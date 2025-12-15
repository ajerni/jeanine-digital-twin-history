How to use this password protection

1. Generate password hash:
 - Visit generate_hash.php in your browser (on server) or in terminal: php generate_hash_cli.php
 - Enter your desired password
 - Copy the generated hash

2. Configure:
 - open config.php
 - Paste the hash into $passwordHash = 'YOUR_HASH_HERE';
 - Save the file

3. Secure:
 - Delete or protect generate_hash.php after use (optional)
 - Ensure config.php is not publicly accessible (add to .gitignore)

4. Test:
 - Visit index.html
 - You should see the login form
 - Enter your password to access the chat archive
