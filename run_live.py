import os
import sys
import time
import re
import socket
import signal
import atexit
import subprocess
import urllib.request

# Enable ANSI escape sequences for Windows console
os.system('')

# Ensure UTF-8 output
if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, 'backend')
FRONTEND_DIR = os.path.join(ROOT_DIR, 'frontend')
TOOLS_DIR = os.path.join(ROOT_DIR, '.tools')
CLOUDFLARED_EXE = os.path.join(TOOLS_DIR, 'cloudflared.exe')
TUNNEL_LOG = os.path.join(TOOLS_DIR, 'tunnel.log')

# Color codes
CYAN = '\033[96m'
GREEN = '\033[92m'
YELLOW = '\033[93m'
RED = '\033[91m'
MAGENTA = '\033[95m'
BOLD = '\033[1m'
DIM = '\033[2m'
RESET = '\033[0m'

processes = []

def cleanup():
    """Clean up all child processes on exit."""
    for p in processes:
        try:
            if p.poll() is None:
                if sys.platform == 'win32':
                    subprocess.run(
                        ['taskkill', '/F', '/T', '/PID', str(p.pid)],
                        stdout=subprocess.DEVNULL,
                        stderr=subprocess.DEVNULL
                    )
                else:
                    p.terminate()
        except Exception:
            pass

atexit.register(cleanup)

def signal_handler(sig, frame):
    print(f"\n{YELLOW}Stopping all SBTS services and tunnel cleanly...{RESET}")
    cleanup()
    print(f"{GREEN}All services stopped successfully. Have a great day!{RESET}\n")
    sys.exit(0)

signal.signal(signal.SIGINT, signal_handler)
signal.signal(signal.SIGTERM, signal_handler)

def get_lan_ip():
    """Detect LAN IPv4 address for local Wi-Fi sharing."""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return '127.0.0.1'

def ensure_cloudflared():
    """Check or download portable cloudflared binary."""
    os.makedirs(TOOLS_DIR, exist_ok=True)
    if os.path.exists(CLOUDFLARED_EXE):
        if os.path.getsize(CLOUDFLARED_EXE) > 25 * 1024 * 1024:
            return CLOUDFLARED_EXE
        try:
            os.remove(CLOUDFLARED_EXE)
        except Exception:
            return None

    print(f"{CYAN}Checking cloudflared tunnel agent...{RESET}")
    url = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
    try:
        import socket
        socket.setdefaulttimeout(8)
        urllib.request.urlretrieve(url, CLOUDFLARED_EXE)
        if os.path.exists(CLOUDFLARED_EXE) and os.path.getsize(CLOUDFLARED_EXE) > 25 * 1024 * 1024:
            print(f"{GREEN}cloudflared downloaded successfully.{RESET}")
            return CLOUDFLARED_EXE
        else:
            try:
                os.remove(CLOUDFLARED_EXE)
            except Exception:
                pass
            return None
    except Exception as e:
        print(f"{YELLOW}Tunnel agent download skipped ({e}). Running locally.{RESET}")
        return None

def setup_backend_environment():
    """Ensure backend .env and application key exist without overwriting database configs."""
    env_file = os.path.join(BACKEND_DIR, '.env')
    env_example = os.path.join(BACKEND_DIR, '.env.example')

    # 1. Ensure .env exists from .env.example if missing
    if not os.path.exists(env_file) and os.path.exists(env_example):
        print(f"{CYAN}Initializing backend/.env from .env.example...{RESET}")
        with open(env_example, 'r', encoding='utf-8') as f:
            content = f.read()
        with open(env_file, 'w', encoding='utf-8') as f:
            f.write(content)

    # 2. Ensure APP_KEY
    if os.path.exists(env_file):
        with open(env_file, 'r', encoding='utf-8') as f:
            env_content = f.read()
        if 'APP_KEY=' not in env_content or 'APP_KEY=\n' in env_content or env_content.endswith('APP_KEY='):
            print(f"{CYAN}Generating Laravel application key...{RESET}")
            subprocess.run(['php', 'artisan', 'key:generate', '--force'], cwd=BACKEND_DIR, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def start_backend():
    """Start Laravel artisan serve process on port 8000 with multiple workers."""
    env = os.environ.copy()
    env['PHP_CLI_SERVER_WORKERS'] = '4'
    cmd = ['php', 'artisan', 'serve', '--host=127.0.0.1', '--port=8000', '--no-reload']
    p = subprocess.Popen(
        cmd,
        cwd=BACKEND_DIR,
        env=env,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        shell=False
    )
    processes.append(p)
    return p

def start_reverb():
    """Start Laravel Reverb WebSocket server on port 8080."""
    cmd = ['php', 'artisan', 'reverb:start', '--host=0.0.0.0', '--port=8080']
    p = subprocess.Popen(
        cmd,
        cwd=BACKEND_DIR,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        shell=False
    )
    processes.append(p)
    return p

def start_frontend():
    """Start Vite development server on port 5173."""
    cmd = 'npm run dev -- --host 0.0.0.0 --port 5173'
    p = subprocess.Popen(
        cmd,
        cwd=FRONTEND_DIR,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        shell=True
    )
    processes.append(p)
    return p

def start_tunnel():
    """Start Cloudflare tunnel or fallback SSH tunnel and return public URL."""
    live_url = None

    try:
        cf_exe = ensure_cloudflared()
        if os.path.exists(TUNNEL_LOG):
            try:
                os.remove(TUNNEL_LOG)
            except Exception:
                pass

        if cf_exe and os.path.exists(cf_exe):
            cmd = [cf_exe, 'tunnel', '--url', 'http://127.0.0.1:5173', '--logfile', TUNNEL_LOG]
            p = subprocess.Popen(
                cmd,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            processes.append(p)

            # Wait for the trycloudflare URL to be written into tunnel.log
            start_time = time.time()
            while time.time() - start_time < 20:
                time.sleep(0.4)
                if os.path.exists(TUNNEL_LOG):
                    try:
                        with open(TUNNEL_LOG, 'r', errors='ignore') as f:
                            content = f.read()
                        match = re.search(r'https://[a-zA-Z0-9-]+\.trycloudflare\.com', content)
                        if match:
                            live_url = match.group(0)
                            break
                    except Exception:
                        pass
    except Exception as e:
        print(f"{YELLOW}[!] Cloudflare tunnel init skipped: {e}{RESET}")

    # Fallback to Pinggy SSH tunnel if cloudflare didn't return URL
    if not live_url:
        try:
            print(f"{YELLOW}Switching to SSH Pinggy fallback tunnel...{RESET}")
            cmd = ['ssh', '-p', '443', '-R0:localhost:5173', '-o', 'StrictHostKeyChecking=no', '-o', 'ServerAliveInterval=30', 'a.pinggy.io']
            p = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding='utf-8',
                errors='replace'
            )
            processes.append(p)
            start_time = time.time()
            while time.time() - start_time < 15:
                line = p.stdout.readline()
                if not line:
                    time.sleep(0.1)
                    continue
                match = re.search(r'https://[a-zA-Z0-9-]+\.(?:a\.free\.pinggy\.link|pinggy\.link)', line)
                if match:
                    live_url = match.group(0)
                    break
        except Exception as e:
            print(f"{YELLOW}[!] Fallback tunnel unavailable: {e}{RESET}")

    return live_url

def display_dashboard(live_url, lan_ip):
    """Render clean, 100% English command center UI."""
    os.system('cls' if sys.platform == 'win32' else 'clear')

    print(f"\n{CYAN}{BOLD}==================================================================================={RESET}")
    print(f"{CYAN}{BOLD}          SMART BUG TRACKING SYSTEM (SBTS) - LIVE SERVER DASHBOARD                {RESET}")
    print(f"{CYAN}{BOLD}==================================================================================={RESET}\n")

    if live_url:
        print(f"  {GREEN}{BOLD}[+] PUBLIC LIVE URL (Accessible from any phone, laptop, or browser):{RESET}")
        print(f"  {CYAN}{BOLD}    -->  {live_url}{RESET}")
        print(f"  {DIM}         (Copy and send this link to your teacher, peers, or evaluators){RESET}\n")
    else:
        print(f"  {YELLOW}{BOLD}[!] Public tunnel is initializing or offline.{RESET}\n")

    print(f"  {BOLD}[*] LOCAL MACHINE ACCESS:{RESET}")
    print(f"      -->  {CYAN}http://localhost:5173{RESET}\n")

    print(f"  {BOLD}[*] SAME WI-FI / LAN ACCESS (Mobile or Lab PCs on same Wi-Fi):{RESET}")
    print(f"      -->  {CYAN}http://{lan_ip}:5173{RESET}\n")

    print(f"  {BOLD}[*] BACKEND API SERVER:{RESET}")
    print(f"      -->  {DIM}http://127.0.0.1:8000 (Laravel + Supabase PostgreSQL Active){RESET}\n")

    print(f"  {BOLD}[*] REVERB WEBSOCKET SERVER:{RESET}")
    print(f"      -->  {DIM}ws://127.0.0.1:8080 (Real-time Broadcast Active){RESET}\n")

    print(f"{BOLD}-----------------------------------------------------------------------------------{RESET}")
    print(f"{BOLD}  DEMO LOGIN CREDENTIALS (Pre-seeded test accounts):                              {RESET}")
    print(f"{BOLD}-----------------------------------------------------------------------------------{RESET}")
    print(f"   Project Manager:  {YELLOW}manager@sbts.local{RESET}   | Password: {GREEN}password123{RESET}")
    print(f"   Developer:        {YELLOW}developer@sbts.local{RESET} | Password: {GREEN}password123{RESET}")
    print(f"   QA Tester:        {YELLOW}tester@sbts.local{RESET}    | Password: {GREEN}password123{RESET}")
    print(f"   Workspace Admin:  {YELLOW}admin@sbts.local{RESET}     | Password: {GREEN}password123{RESET}")
    print(f"{BOLD}-----------------------------------------------------------------------------------{RESET}\n")

    print(f"  {YELLOW}INSTRUCTIONS:{RESET}")
    print(f"  1. Keep this terminal open. The live link remains active as long as this runs.")
    print(f"  2. Open the Public URL on your phone or send to others to explore the system.")
    print(f"  3. Press {RED}{BOLD}Ctrl + C{RESET} to cleanly stop all servers and close the tunnel.\n")

def main():
    print(f"\n{CYAN}{BOLD}Initializing Smart Bug Tracking System (SBTS)...{RESET}")

    # 1. Setup backend environment without altering database config
    setup_backend_environment()

    # 2. Start Backend
    print(f"{CYAN}Starting Laravel Backend (Port 8000)...{RESET}")
    backend_proc = start_backend()
    time.sleep(1)

    # 2b. Start Reverb WebSocket Server
    print(f"{CYAN}Starting Laravel Reverb WebSocket Server (Port 8080)...{RESET}")
    reverb_proc = start_reverb()
    time.sleep(1)

    # 3. Start Frontend
    print(f"{CYAN}Starting React + Vite Frontend (Port 5173)...{RESET}")
    frontend_proc = start_frontend()
    time.sleep(2)

    # 4. Detect LAN IP
    lan_ip = get_lan_ip()

    # 5. Start Tunnel
    print(f"{CYAN}Creating secure public live tunnel...{RESET}")
    live_url = start_tunnel()

    # 6. Display Dashboard
    display_dashboard(live_url, lan_ip)

    # Keep alive until Ctrl+C with active crash watchdog & auto-restart
    try:
        while True:
            time.sleep(3)
            # 1. Watchdog: Auto-restart Backend if exited
            if backend_proc.poll() is not None:
                backend_proc = start_backend()
            # 2. Watchdog: Auto-restart Reverb if exited
            if reverb_proc.poll() is not None:
                reverb_proc = start_reverb()
            # 3. Watchdog: Auto-restart Frontend if exited
            if frontend_proc.poll() is not None:
                frontend_proc = start_frontend()
    except KeyboardInterrupt:
        pass

if __name__ == '__main__':
    main()
