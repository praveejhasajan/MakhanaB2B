<?php
// Makhanabazar Lead Handler
// Sends data to Node.js backend for processing

header('Content-Type: text/html; charset=utf-8');

// POST only
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo 'Method Not Allowed';
    exit;
}

// Sanitize inputs
function clean($data) {
    return htmlspecialchars(trim($data), ENT_QUOTES, 'UTF-8');
}

$buyer_name = clean($_POST['buyer_name'] ?? '');
$company = clean($_POST['company'] ?? $_POST['company_name'] ?? '');
$email = clean($_POST['email'] ?? $_POST['buyer_email'] ?? '');
$country = clean($_POST['country'] ?? $_POST['buyer_country'] ?? '');
$quantity = clean($_POST['quantity'] ?? $_POST['requirement_qty'] ?? '');
$incoterm = clean($_POST['incoterm'] ?? $_POST['shipping_term'] ?? '');
$details = clean($_POST['details'] ?? $_POST['buyer_message'] ?? '');

// Validate
$errors = [];
if (empty($buyer_name)) $errors[] = 'Name is required';
if (empty($email)) $errors[] = 'Email is required';
if (empty($country)) $errors[] = 'Destination country is required';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = 'Invalid email format';

if (!empty($errors)) {
    echo '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Error</title>';
    echo '<style>body{font-family:sans-serif;max-width:500px;margin:80px auto;padding:20px;text-align:center;}';
    echo '.error{color:#d32f2f;background:#ffebee;padding:16px;border-radius:8px;margin-bottom:20px;}';
    echo 'a{color:#1565c0;}</style></head><body>';
    echo '<h2>Missing Information</h2>';
    echo '<div class="error">' . implode('<br>', $errors) . '</div>';
    echo '<p><a href="javascript:history.back()">&#8592; Go Back</a></p>';
    echo '</body></html>';
    exit;
}

// Build payload
$payload = [
    'name' => $buyer_name,
    'phone' => '',
    'requirement' => "$quantity $incoterm $details",
    'quantity' => $quantity,
    'location' => $country,
    'purpose' => $incoterm,
    'intent' => '',
    'source' => 'Makhanabazar Export Query Form',
    'email' => $email,
    'company' => $company
];

// Send to Node.js backend
$node_url = 'http://127.0.0.1:3001/api/leads';
$ch = curl_init($node_url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 10);

$response = curl_exec($ch);
$http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

// Also send email notification
$to = 'enquiry@krishipurnaorganic.com';
$subject = "Export Query: {$buyer_name} - {$country}" . ($incoterm ? " [{$incoterm}]" : '');
$message = "=== MAKHABAZAR EXPORT QUERY ===\n\n";
$message .= "Buyer Name: {$buyer_name}\n";
$message .= "Company: {$company}\n";
$message .= "Email: {$email}\n";
$message .= "Destination: {$country}\n";
$message .= "Quantity: {$quantity}\n";
$message .= "Incoterm: {$incoterm}\n";
$message .= "Details: {$details}\n";
$message .= "\n---\n";
$message .= "IP: " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown') . "\n";
$message .= "Time: " . date('Y-m-d H:i:s') . "\n";
$message .= "URL: " . ($_SERVER['HTTP_REFERER'] ?? 'direct') . "\n";

$headers = [
    'From' => 'noreply@makhanabazar.com',
    'Reply-To' => $email,
    'X-Mailer' => 'PHP/' . phpversion(),
    'Content-Type' => 'text/plain; charset=UTF-8'
];
$header_str = '';
foreach ($headers as $k => $v) {
    $header_str .= "{$k}: {$v}\r\n";
}
$sent = mail($to, $subject, $message, $header_str);

// Success page
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Export Query Sent | Makhanabazar</title>
<style>
body{font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:80px auto;padding:24px;text-align:center;background:#f5f5f5;}
.card{background:#fff;border-radius:16px;padding:48px 32px;box-shadow:0 4px 24px rgba(0,0,0,0.08);}
.check{width:64px;height:64px;background:#25d366;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:32px;color:#fff;margin-bottom:20px;}
h1{color:#1a1a2e;margin:0 0 12px;}
p{color:#555;line-height:1.6;margin:0 0 8px;}
.next{margin-top:24px;padding:12px 24px;background:transparent;border:2px solid #25d366;color:#075e54;border-radius:50px;text-decoration:none;display:inline-block;font-weight:600;}
.next:hover{background:#f0fdf4;}
small{color:#888;display:block;margin-top:20px;}
</style>
</head>
<body>
<div class="card">
<div class="check">&#10003;</div>
<h1>Thank You, <?php echo $buyer_name; ?>!</h1>
<p>Your export query has been received successfully.</p>
<p><strong>Our export team will respond within 4 working hours</strong> with a detailed quote based on your requirements.</p>
<?php if ($quantity): ?>
<p style="margin-top:16px;font-size:0.9rem;">Query summary: <strong><?php echo $quantity; ?></strong> to <strong><?php echo $country; ?></strong><?php if ($incoterm): ?> (<?php echo $incoterm; ?>)<?php endif; ?></p>
<?php endif; ?>
<a href="/export-wholesale-makhana-india.html" class="next">&#8592; Back to Export Hub</a>
<br><br>
<small>Or WhatsApp us directly: +91 92119 59766</small>
</div>
</body>
</html>
<?php exit; ?>
