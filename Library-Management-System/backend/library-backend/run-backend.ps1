$env:JAVA_HOME = "C:\Program Files\Java\jdk-27.0.1.1"
$env:DB_URL = "jdbc:mysql://localhost:3306/library_management_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"

$env:DB_USERNAME = Read-Host "Enter MySQL username (default: root)"
if ([string]::IsNullOrWhiteSpace($env:DB_USERNAME)) {
    $env:DB_USERNAME = "root"
}

$secPass = Read-Host "Enter MySQL password" -AsSecureString
$env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secPass)
)

& "C:\Program Files\JetBrains\IntelliJ IDEA 2026.3\plugins\maven-plugin\lib\maven3\bin\mvn.cmd" spring-boot:run
