<?php
$file = '/var/www/mysite/data/queries.json';
echo "PHP SAPI: " . php_sapi_name() . "\n";
echo "Current user: " . exec('whoami') . "\n";
echo "File exists: " . (file_exists($file) ? 'yes' : 'no') . "\n";
echo "File writable: " . (is_writable($file) ? 'yes' : 'no') . "\n";
echo "Dir writable: " . (is_writable(dirname($file)) ? 'yes' : 'no') . "\n";
echo "open_basedir: " . ini_get('open_basedir') . "\n";

$result = file_put_contents($file, date('c'));
echo "Write result: " . var_export($result, true) . "\n";
if (!$result) {
    echo "Error: " . var_export(error_get_last(), true) . "\n";
}
