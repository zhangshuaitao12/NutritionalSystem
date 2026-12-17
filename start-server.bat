@echo off
set JAVA_HOME=C:\Program Files\Java\jdk1.8.0_131
set PATH=d:\tools\apache-maven-3.9.6\bin;%JAVA_HOME%\bin;%PATH%
cd /d d:\code\nutritionalSystem\server
mvn -s d:\tools\apache-maven-3.9.6\conf\settings-nutrition.xml spring-boot:run
