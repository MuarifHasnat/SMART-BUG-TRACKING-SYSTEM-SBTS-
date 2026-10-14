<?php

namespace App\Enums;

enum UserRole: string
{
    case ADMIN = 'ADMIN';
    case DEVELOPER = 'DEVELOPER';
    case QA_TESTER = 'QA_TESTER';
    case PROJECT_MANAGER = 'PROJECT_MANAGER';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
