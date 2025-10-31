# TOPOLOGY

<div align="center">
  <img width="670" height="500" alt="network_topology" src="https://github.com/user-attachments/assets/f2c68cdf-2dc6-40e9-b594-0e1471e4da9a" />
</div>

<div align="center">
  <strong>Topology Type:</strong> Wireless Star
</div>

## Central Node

- **TL-WR820N Router**  
  Acts as the hub of the network. All devices connect to this router wirelessly.  
  It handles DHCP, routing, and possibly firewall/NAT functions.

## Connected Devices (Spokes)

- **ESP32 (Top)**  
  Microcontroller for control integration.

- **Receptionist Device (Left)**  
  A client device used for administrative tasks and customer check-ins.

- **Smarphone Customer (Right)**  
  Represents a mobile client—possibly a customer accessing services like Wi-Fi and a web portal for payment.

- **Raspberry Pi (Bottom)**  
  Used for data collection, automation, and server tasks.

## NOTE

1. **Make sure to be connected to:**
   - **SSID:** `SARGO`
   - **Password:** `<refer to the assigned password>`

2. **If using a Windows PC, set the 'SARGO' network as a Private Network.**

3. **To access the SARGO web app frontend on Windows, download and run the executable:**  
   `dist/SARGO.exe`
