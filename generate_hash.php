<?php
/**
 * Password Hash Generator
 * 
 * Run this script to generate a password hash.
 * Copy the hash to config.php
 * 
 * Usage: php generate_hash.php
 * Or visit in browser and enter your password
 */

// If password is provided via POST, generate hash
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['password'])) {
    $password = $_POST['password'];
    $hash = password_hash($password, PASSWORD_DEFAULT);
    
    echo "<!DOCTYPE html>
<html>
<head>
    <title>Password Hash Generated</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
        .box { background: #f0f0f0; padding: 20px; border-radius: 8px; margin: 20px 0; }
        code { background: #e0e0e0; padding: 2px 6px; border-radius: 4px; }
        .hash { background: #fff; padding: 15px; border: 2px solid #667eea; border-radius: 8px; font-family: monospace; word-break: break-all; }
        .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 15px; border-radius: 8px; margin: 20px 0; }
    </style>
</head>
<body>
    <h1>✅ Password Hash Generated</h1>
    
    <div class='warning'>
        <strong>⚠️ Important:</strong> Copy this hash to your <code>config.php</code> file in the <code>\$passwordHash</code> variable.
    </div>
    
    <div class='box'>
        <h2>Your Password Hash:</h2>
        <div class='hash'>{$hash}</div>
    </div>
    
    <div class='box'>
        <h2>Instructions:</h2>
        <ol>
            <li>Open <code>config.php</code> in your editor</li>
            <li>Find the line: <code>\$passwordHash = '';</code></li>
            <li>Replace the empty string with the hash above</li>
            <li>Save the file</li>
            <li><strong>Delete or secure this generate_hash.php file!</strong></li>
        </ol>
    </div>
    
    <p><a href='generate_hash.php'>← Generate another hash</a></p>
</body>
</html>";
    exit;
}

// Show form to enter password
?>
<!DOCTYPE html>
<html>
<head>
    <title>Generate Password Hash</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            max-width: 600px; 
            margin: 50px auto; 
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            background: white;
            padding: 40px;
            border-radius: 16px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
        }
        h1 { 
            color: #667eea; 
            margin-bottom: 10px;
        }
        .subtitle {
            color: #666;
            margin-bottom: 30px;
        }
        label {
            display: block;
            font-weight: 600;
            margin-bottom: 8px;
            color: #555;
        }
        input[type="password"] {
            width: 100%;
            padding: 12px;
            border: 2px solid #e0e0e0;
            border-radius: 8px;
            font-size: 1em;
            box-sizing: border-box;
        }
        input[type="password"]:focus {
            outline: none;
            border-color: #667eea;
        }
        button {
            width: 100%;
            padding: 12px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 1em;
            font-weight: 600;
            cursor: pointer;
            margin-top: 15px;
        }
        button:hover {
            opacity: 0.9;
        }
        .info {
            background: #f0f0f0;
            padding: 15px;
            border-radius: 8px;
            margin-top: 20px;
            font-size: 0.9em;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔐 Generate Password Hash</h1>
        <p class="subtitle">Enter the password you want to use for protecting the chat archive</p>
        
        <form method="POST">
            <label for="password">Password:</label>
            <input type="password" id="password" name="password" required autofocus>
            <button type="submit">Generate Hash</button>
        </form>
        
        <div class="info">
            <strong>Note:</strong> This will generate a secure hash of your password. 
            The hash will be stored in <code>config.php</code> - never store the plain password!
        </div>
    </div>
</body>
</html>

