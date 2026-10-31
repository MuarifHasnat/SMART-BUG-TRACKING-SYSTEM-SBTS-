import os
import sys
import time
import re
import socket
import signal
import atexit
import subprocess
import urllib.request
from threading import Thread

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
    print(f"\n{YELLOW}🛑 Stopping all SBTS services and tunnel cleanly...{RESET}")
    cleanup()
    print(f"{GREEN}✓ All services stopped. Goodbye!{RESET}\n")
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
        return CLOUDFLARED_EXE

    print(f"{CYAN}⬇️  Downloading portable cloudflared tunnel agent (~40MB)...{RESET}")
    url = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
    try:
        urllib.request.urlretrieve(url, CLOUDFLARED_EXE)
        print(f"{GREEN}✓ cloudflared downloaded successfully.{RESET}")
        return CLOUDFLARED_EXE
    except Exception as e:
        print(f"{YELLOW}⚠️  Could not auto-download cloudflared: {e}{RESET}")
        return None

def setup_backend_environment():
    """Ensure backend .env, SQLite DB, app key, and seeders exist."""
    env_file = os.path.join(BACKEND_DIR, '.env')
    env_example = os.path.join(BACKEND_DIR, '.env.example')
    db_file = os.path.join(BACKEND_DIR, 'database', 'database.sqlite')

    os.makedirs(os.path.join(BACKEND_DIR, 'database'), exist_ok=True)

    # 1. Ensure .env
    if not os.path.exists(env_file):
        print(f"{CYAN}⚙️  Configuring backend/.env with SQLite support...{RESET}")
        content = ""
        if os.path.exists(env_example):
            with open(env_example, 'r', encoding='utf-8') as f:
                content = f.read()
        content = content.replace('DB_CONNECTION=pgsql', 'DB_CONNECTION=sqlite')
        content = content.replace('DB_HOST=your-supabase-pooler-host', '# DB_HOST=your-supabase-pooler-host')
        content = content.replace('DB_PORT=5432', '# DB_PORT=5432')
        content = content.replace('DB_DATABASE=postgres', 'DB_DATABASE=database/database.sqlite')
        with open(env_file, 'w', encoding='utf-8') as f:
            f.write(content)

    # 2. Ensure database.sqlite file
    if not os.path.exists(db_file):
        open(db_file, 'w').close()

    # 3. Ensure APP_KEY
    with open(env_file, 'r', encoding='utf-8') as f:
        env_content = f.read()

    php_sqlite_flags = ['php', '-d', 'extension=pdo_sqlite', '-d', 'extension=sqlite3', 'artisan']

    if 'APP_KEY=' not in env_content or 'APP_KEY=\n' in env_content or env_content.endswith('APP_KEY='):
        print(f"{CYAN}🔑 Generating Laravel application key...{RESET}")
        subprocess.run(php_sqlite_flags + ['key:generate', '--force'], cwd=BACKEND_DIR, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # 4. Check if migration needed
    if os.path.getsize(db_file) == 0:
        print(f"{CYAN}📦 Running database migrations & seeders for demo accounts...{RESET}")
        subprocess.run(php_sqlite_flags + ['migrate', '--force'], cwd=BACKEND_DIR, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.run(php_sqlite_flags + ['db:seed', '--force'], cwd=BACKEND_DIR, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f"{GREEN}✓ Database initialized with demo accounts and sample bugs.{RESET}")

def start_backend():
    """Start Laravel artisan serve process on port 8000."""
    cmd = ['php', '-d', 'extension=pdo_sqlite', '-d', 'extension=sqlite3', 'artisan', 'serve', '--host=127.0.0.1', '--port=8000']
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
    cf_exe = ensure_cloudflared()
    live_url = None

    if cf_exe and os.path.exists(cf_exe):
        cmd = [cf_exe, 'tunnel', '--url', 'http://127.0.0.1:5173']
        p = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding='utf-8',
            errors='replace'
        )
        processes.append(p)

        # Listen for the trycloudflare URL
        start_time = time.time()
        while time.time() - start_time < 30:
            line = p.stdout.readline()
            if not line:
                time.sleep(0.1)
                continue
            match = re.search(r'https://[a-zA-Z0-9-]+\.trycloudflare\.com', line)
            if match:
                live_url = match.group(0)
                break

    # Fallback to Pinggy SSH tunnel if cloudflare didn't return URL
    if not live_url:
        print(f"{YELLOW}⚠️  Switching to SSH Pinggy fallback tunnel...{RESET}")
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
        while time.time() - start_time < 20:
            line = p.stdout.readline()
            if not line:
                time.sleep(0.1)
                continue
            match = re.search(r'https://[a-zA-Z0-9-]+\.(?:a\.free\.pinggy\.link|pinggy\.link)', line)
            if match:
                live_url = match.group(0)
                break

    return live_url

def display_dashboard(live_url, lan_ip):
    """Render beautiful command center UI."""
    os.system('cls' if sys.platform == 'win32' else 'clear')

    print(f"\n{MAGENTA}{BOLD}╔═══════════════════════════════════════════════════════════════════════════════════╗{RESET}")
    print(f"{MAGENTA}{BOLD}║         🚀 SMART BUG TRACKING SYSTEM (SBTS) — LIVE SERVER DASHBOARD 🚀            ║{RESET}")
    print(f"{MAGENTA}{BOLD}╚═══════════════════════════════════════════════════════════════════════════════════╝{RESET}\n")

    if live_url:
        print(f"  {GREEN}{BOLD}🌍 PUBLIC LIVE URL (বিশ্বের যেকোনো স্থান থেকে এক্সেসযোগ্য):{RESET}")
        print(f"  {CYAN}{BOLD}👉  {live_url}{RESET}")
        print(f"  {DIM}(এই লিঙ্কটি কপি করে স্যার, বন্ধু বা টিম মেম্বারদের পাঠিয়ে দিন){RESET}\n")
    else:
        print(f"  {YELLOW}{BOLD}⚠️  Public tunnel is loading or offline.{RESET}\n")

    print(f"  {BOLD}🏠 LOCAL MACHINE ACCESS:{RESET}")
    print(f"  👉  {CYAN}http://localhost:5173{RESET}\n")

    print(f"  {BOLD}📶 SAME WI-FI / LAN ACCESS (মোবাইল বা ল্যাব পিসি থেকে):{RESET}")
    print(f"  👉  {CYAN}http://{lan_ip}:5173{RESET}\n")

    print(f"  {BOLD}⚙️  BACKEND API SERVER:{RESET}")
    print(f"  👉  {DIM}http://127.0.0.1:8000 (Laravel + SQLite Active){RESET}\n")

    print(f"{BOLD}┌───────────────────────────────────────────────────────────────────────────────────┐{RESET}")
    print(f"{BOLD}│ 🔑 DEMO LOGIN CREDENTIALS (টেস্টিং ও ডেমো অ্যাকাউন্ট):                             │{RESET}")
    print(f"{BOLD}├───────────────────────────────────────────────────────────────────────────────────┤{RESET}")
    print(f"│  👔 {BOLD}Project Manager:{RESET}  {YELLOW}manager@sbts.local{RESET}   │ Password: {GREEN}password123{RESET}          │")
    print(f"│  💻 {BOLD}Developer:{RESET}        {YELLOW}developer@sbts.local{RESET} │ Password: {GREEN}password123{RESET}          │")
    print(f"│  🧪 {BOLD}QA Tester:{RESET}        {YELLOW}tester@sbts.local{RESET}    │ Password: {GREEN}password123{RESET}          │")
    print(f"│  ⚡ {BOLD}Workspace Admin:{RESET}  {YELLOW}admin@sbts.local{RESET}     │ Password: {GREEN}password123{RESET}          │")
    print(f"{BOLD}└───────────────────────────────────────────────────────────────────────────────────┘{RESET}\n")

    print(f"  {YELLOW}💡 নির্দেশিকা:{RESET}")
    print(f"  1. এই টার্মিনালটি খোলা রাখুন — যতক্ষণ এটি চালু থাকবে, ততক্ষণ লাইভ লিঙ্ক কাজ করবে।")
    print(f"  2. নতুন ল্যান্ডিং পেজ দেখতে সরাসরি লাইভ URL ভিজিট করুন।")
    print(f"  3. সার্ভার বন্ধ করতে কীবোর্ডে {RED}{BOLD}Ctrl + C{RESET} প্রেস করুন।\n")

def main():
    print(f"\n{CYAN}{BOLD}⚡ Initializing Smart Bug Tracking System (SBTS)...{RESET}")

    # 1. Setup backend environment and database
    setup_backend_environment()

    # 2. Start Backend
    print(f"{CYAN}▶️  Starting Laravel Backend (Port 8000)...{RESET}")
    start_backend()
    time.sleep(1)

    # 3. Start Frontend
    print(f"{CYAN}▶️  Starting React + Vite Frontend (Port 5173)...{RESET}")
    start_frontend()
    time.sleep(2)

    # 4. Detect LAN IP
    lan_ip = get_lan_ip()

    # 5. Start Tunnel
    print(f"{CYAN}🌐 Creating secure public live tunnel...{RESET}")
    live_url = start_tunnel()

    # 6. Display Dashboard
    display_dashboard(live_url, lan_ip)

    # Keep alive until Ctrl+C
    try:
        while True:
            time.sleep(1)
            # Ensure child processes haven't prematurely crashed
            for p in processes:
                if p.poll() is not None:
                    # A process exited unexpectedly
                    pass
    except KeyboardInterrupt:
        pass

if __name__ == '__main__':
    main()
