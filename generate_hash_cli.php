<?php
/**
 * Command Line Password Hash Generator
 * 
 * Usage: php generate_hash_cli.php
 * Then enter your password when prompted
 */

echo "🔐 Password Hash Generator\n";
echo "==========================\n\n";

// Read password from command line (hidden input)
echo "Enter password: ";
$password = readline();

if (empty($password)) {
    echo "❌ Error: Password cannot be empty!\n";
    exit(1);
}

// Generate hash
$hash = password_hash($password, PASSWORD_DEFAULT);

echo "\n✅ Password hash generated successfully!\n\n";
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
echo "Copy this hash to config.php:\n\n";
echo $hash . "\n\n";
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
echo "Instructions:\n";
echo "1. Open config.php in your editor\n";
echo "2. Find: \$passwordHash = '';\n";
echo "3. Replace with: \$passwordHash = '" . $hash . "';\n";
echo "4. Save the file\n\n";
