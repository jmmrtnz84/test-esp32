# SARGO: Smart Automated Rental Game Operation

![Project Status](https://img.shields.io/badge/Status-Active-green)
![Hardware](https://img.shields.io/badge/Hardware-ESP32%20%2B%20Raspberry%20Pi-blue)
![Frontend](https://img.shields.io/badge/Frontend-React-61DAFB)
![Backend](https://img.shields.io/badge/Backend-Flask-000000)
![Protocol](https://img.shields.io/badge/Protocol-MQTT%20%7C%20HTTP-orange)

## 📌 Overview

**SARGO** is a comprehensive capstone project that modernizes billiard rental management by combining **IoT hardware automation** with a **web-based management system**. This solution provides real-time sales tracking, automated controls, and QR-based payment simulation to streamline the entire rental process for our client. 

### System Components

**🔧 Hardware Side (ESP32 + Raspberry Pi):**
- Controls billiard tables using start/end buttons
- LED indicators and buzzer alerts for session notifications
- Automated table access control with servo-powered panels

**💻 Software Side (React + Flask):**
- Comprehensive session tracking (time, pricing, payment records)
- Administrative dashboard with sales reporting divided into Daily, Weekly, and Monthly
- Sales data export functionality (PDF/CSV formats)
- Digital payment simulation through replicated GCash/Maya interfaces
- QR code generation for contactless payment processing
- Decoupled architecture supporting both standalone and integrated operation modes

## 📦 Prerequisites
- Python installed
- Node.js and npm
- Raspberry Pi
- ESP32 development board

## 👥 Team

- **[Joanna Mae Martinez]** - Project Leader
- **[Andreiy Enriquez]** - Hardware Developer
- **[Raymond Charles Palatino]** - Frontend Developer
- **[Mark Nathan Olmedo]** - Backend Developer
- **[Marco Antonio Tecson]** - DevOps
