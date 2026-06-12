$Cwd = "C:\ABDUL RAHMAN\Projects\Stay Mate"
$ToolsDir = "$Cwd\.tools"

if (!(Test-Path $ToolsDir)) {
    New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null
}

# 1. Check Database Availability & Perform Fallback
Write-Host "==================================================" -ForegroundColor Green
Write-Host "       StayMate - Automation Bootstrapper" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host "Checking local database on localhost:3306..." -ForegroundColor Cyan

$mysqlActive = $false
try {
    $socket = New-Object System.Net.Sockets.TcpClient("localhost", 3306)
    if ($socket.Connected) {
        $mysqlActive = $true
        $socket.Close()
    }
} catch {
    # Connection failed
}

$propsFile = "$Cwd\backend\src\main\resources\application.properties"
$propsBackup = "$Cwd\backend\src\main\resources\application.properties.bak"

if (!$mysqlActive) {
    Write-Host "MySQL database is not active on port 3306." -ForegroundColor Yellow
    Write-Host "Configuring StayMate to use H2 In-Memory Database fallback..." -ForegroundColor Yellow
    
    # Backup original properties
    if (!(Test-Path $propsBackup)) {
        Copy-Item -Path $propsFile -Destination $propsBackup -Force
    }
    
    # Write H2 properties
    $h2Config = @'
# Server Port
server.port=8080

# Database Configuration (H2 In-Memory Fallback)
spring.datasource.url=jdbc:h2:mem:staymate_db;DB_CLOSE_DELAY=-1;MODE=MySQL
spring.datasource.driver-class-name=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect

# JPA / Hibernate Configuration
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.open-in-view=false

# JWT Security Configurations
staymate.jwt.secret=5367566B59703373367639792F423F4528482B4D6251655468576D5A71347437
staymate.jwt.expiration-ms=86400000

# Google Gemini API Configurations
gemini.api.key=${GEMINI_API_KEY:}
gemini.api.url=https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent
'@
    Set-Content -Path $propsFile -Value $h2Config -Force
    Write-Host "Application properties reconfigured for H2." -ForegroundColor Green
} else {
    Write-Host "MySQL database connection verified. Running MySQL profile." -ForegroundColor Green
    if (Test-Path $propsBackup) {
        Copy-Item -Path $propsBackup -Destination $propsFile -Force
    }
}

# 2. Check & Download Maven Wrapper
$mvnPath = "$ToolsDir\apache-maven-3.9.6\bin\mvn.cmd"
if (!(Test-Path $mvnPath)) {
    Write-Host "Maven not found. Downloading Apache Maven 3.9.6 (Portable)..." -ForegroundColor Cyan
    $mvnUrl = "https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip"
    $mvnZip = "$ToolsDir\maven.zip"
    Invoke-WebRequest -Uri $mvnUrl -OutFile $mvnZip
    Write-Host "Extracting Maven files..." -ForegroundColor Cyan
    Expand-Archive -Path $mvnZip -DestinationPath $ToolsDir -Force
    Remove-Item $mvnZip -Force
    Write-Host "Maven set up successfully." -ForegroundColor Green
} else {
    Write-Host "Maven already configured." -ForegroundColor Green
}

# 3. Check & Download Node.js Wrapper
$nodeDir = "$ToolsDir\node-v20.12.2-win-x64"
$nodePath = "$nodeDir\node.exe"
if (!(Test-Path $nodePath)) {
    Write-Host "Node.js not found. Downloading Node.js 20.12.2 (Portable Win-x64)..." -ForegroundColor Cyan
    $nodeUrl = "https://nodejs.org/dist/v20.12.2/node-v20.12.2-win-x64.zip"
    $nodeZip = "$ToolsDir\node.zip"
    Invoke-WebRequest -Uri $nodeUrl -OutFile $nodeZip
    Write-Host "Extracting Node.js files..." -ForegroundColor Cyan
    Expand-Archive -Path $nodeZip -DestinationPath $ToolsDir -Force
    Remove-Item $nodeZip -Force
    Write-Host "Node.js set up successfully." -ForegroundColor Green
} else {
    Write-Host "Node.js already configured." -ForegroundColor Green
}

# Update Path for this process execution
$env:Path = "$ToolsDir\apache-maven-3.9.6\bin;$nodeDir;$env:Path"

# 4. Launch Spring Boot Backend
Write-Host "Launching Spring Boot Backend on http://localhost:8080..." -ForegroundColor Cyan
Start-Process cmd.exe -ArgumentList "/c title StayMate-Backend && mvn spring-boot:run" -WorkingDirectory "$Cwd\backend" -WindowStyle Normal

# 5. Launch Vite React Frontend
Write-Host "Installing npm packages & launching Vite dev server..." -ForegroundColor Cyan
Start-Process cmd.exe -ArgumentList "/c title StayMate-Frontend && npm install && npm run dev" -WorkingDirectory "$Cwd\frontend" -WindowStyle Normal

Write-Host ""
Write-Host "==================================================" -ForegroundColor Green
Write-Host "StayMate is bootstrapping!" -ForegroundColor Green
Write-Host "Two Command Prompts have been launched:" -ForegroundColor Green
Write-Host "1. [StayMate-Backend]: Compiling and starting JVM." -ForegroundColor Green
Write-Host "2. [StayMate-Frontend]: Running npm install then starting Vite." -ForegroundColor Green
Write-Host "Once complete, access the app at: http://localhost:5173" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
