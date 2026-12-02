// =====================================================
// Troubleshooting knowledge base
// =====================================================
// Keys match the categories returned by nlpClassifier.js:
// ip, vlan, gateway, connectivity, switch, router, server, general
// Each entry: { label, severity, diagnosis, causes[], solutions[], commands[] }
// =====================================================

const CATEGORY_DATA = {
  ip: {
    label: "IP Addressing Problem",
    severity: "High",
    diagnosis:
      "The device appears to have an incorrect, duplicate or missing IP configuration, so it cannot communicate properly on its network.",
    causes: [
      "Wrong IP address or subnet mask on the device",
      "IP address belongs to a different subnet than the gateway",
      "Duplicate IP address used by another device",
      "DHCP not assigned an address (169.254.x.x shown)",
    ],
    solutions: [
      "Check the IP address and subnet mask against the campus addressing plan (VLAN 10 = 192.168.10.0/24, VLAN 20 = 192.168.20.0/24, VLAN 30 = 192.168.30.0/24, VLAN 40 = 192.168.40.0/24).",
      "Make sure the IP address is in the same subnet as the default gateway.",
      "Change the address if another device is already using it.",
      "If using DHCP, confirm the DHCP server or relay is reachable and the pool is not exhausted.",
    ],
    commands: [
      "ipconfig /all",
      "show ip interface brief",
      "show running-config interface <interface>",
      "interface vlan 10",
      "ip address 192.168.10.1 255.255.255.0",
    ],
  },

  vlan: {
    label: "VLAN Configuration Problem",
    severity: "High",
    diagnosis:
      "The problem looks related to VLAN configuration: a port may be in the wrong VLAN, the VLAN may not exist, or it is not allowed across the trunk.",
    causes: [
      "Access port assigned to the wrong VLAN",
      "VLAN not created on the switch",
      "VLAN not allowed on the trunk link",
      "Native VLAN mismatch between switches",
    ],
    solutions: [
      "Confirm each access port is in the correct VLAN (Admin 10, Faculty 20, Students 30, Laboratory 40).",
      "Create the VLAN on every switch that needs it.",
      "Allow the VLAN on the trunk between the access switch and the core switch.",
      "Make sure both ends of a trunk use the same native VLAN.",
    ],
    commands: [
      "show vlan brief",
      "show interfaces trunk",
      "show interfaces <interface> switchport",
      "vlan 10",
      "name ADMINISTRATION",
      "interface fastEthernet 0/1",
      "switchport mode access",
      "switchport access vlan 10",
      "switchport trunk allowed vlan add 10,20,30,40",
    ],
  },

  gateway: {
    label: "Default Gateway / Inter-VLAN Routing Problem",
    severity: "High",
    diagnosis:
      "Devices can reach hosts in their own VLAN but not other networks, which points to a missing or wrong default gateway or a problem with inter-VLAN routing on the router.",
    causes: [
      "Default gateway missing or incorrect on the device",
      "Router sub-interface or SVI missing for the VLAN",
      "Wrong encapsulation (dot1Q) VLAN ID on the router sub-interface",
      "Router interface is shut down",
    ],
    solutions: [
      "Set the device's default gateway to the router address of its own VLAN.",
      "Create a router sub-interface (router-on-a-stick) for every VLAN.",
      "Check that the encapsulation dot1Q number matches the VLAN ID.",
      "Bring up the router interface with no shutdown.",
    ],
    commands: [
      "show ip route",
      "show ip interface brief",
      "interface gigabitEthernet 0/0.10",
      "encapsulation dot1Q 10",
      "ip address 192.168.10.1 255.255.255.0",
      "interface gigabitEthernet 0/0",
      "no shutdown",
      "ip routing",
    ],
  },

  connectivity: {
    label: "Connectivity / Ping Failure",
    severity: "High",
    diagnosis:
      "The destination cannot be reached. 'Request timed out' usually means packets are being dropped along the path; 'Destination host unreachable' means a device on the path has no route to the destination.",
    causes: [
      "Cable disconnected or interface administratively down",
      "Incorrect IP address, subnet mask or gateway",
      "VLAN or trunk misconfiguration",
      "Firewall or ACL blocking ICMP",
      "Missing route on the router",
    ],
    solutions: [
      "Ping step by step: your own IP, the gateway, a host in the same VLAN, then the remote host.",
      "Check that all links on the path are up and the interfaces are not shut down.",
      "Verify IP, mask and gateway on both source and destination.",
      "Check VLAN membership and trunk settings on the switches in the path.",
      "Review ACLs and routes on the router.",
    ],
    commands: [
      "ping 127.0.0.1",
      "ping <default-gateway>",
      "tracert <destination-ip>",
      "show ip interface brief",
      "show vlan brief",
      "show interfaces trunk",
      "show ip route",
      "show access-lists",
    ],
  },

  switch: {
    label: "Switch Problem",
    severity: "Medium",
    diagnosis:
      "The issue seems to involve a switch: a port may be down, in the wrong mode or VLAN, or the trunk to the core switch may not be working.",
    causes: [
      "Port shut down or err-disabled",
      "Port in the wrong mode (access vs trunk)",
      "Wrong VLAN assigned to the port",
      "Speed or duplex mismatch",
      "Spanning-tree blocking the port",
    ],
    solutions: [
      "Check that the port is up/up and enable it if it is shut down.",
      "Set the correct mode and VLAN on the port.",
      "Confirm the trunk to the core switch is up and carries the needed VLANs.",
      "Set speed and duplex to auto on both ends if there is a mismatch.",
      "Check spanning-tree state for blocked ports.",
    ],
    commands: [
      "show interfaces status",
      "show vlan brief",
      "show interfaces trunk",
      "show spanning-tree",
      "show mac address-table",
      "interface fastEthernet 0/1",
      "no shutdown",
      "switchport mode access",
      "switchport access vlan 10",
    ],
  },

  router: {
    label: "Router / Routing Problem",
    severity: "High",
    diagnosis:
      "The problem appears to be on the router: an interface may be down, an address may be wrong, or routing between the campus networks is not configured.",
    causes: [
      "Router interface shut down or no IP address",
      "Missing routes or IP routing not enabled",
      "Incorrect sub-interface configuration",
      "ACL blocking traffic",
    ],
    solutions: [
      "Make sure every router interface is up/up with the correct IP address.",
      "Enable IP routing and confirm connected networks appear in the routing table.",
      "Verify sub-interfaces and encapsulation for each VLAN.",
      "Review any access lists applied to the interfaces.",
    ],
    commands: [
      "show ip interface brief",
      "show ip route",
      "show running-config",
      "show access-lists",
      "configure terminal",
      "ip routing",
      "interface gigabitEthernet 0/0",
      "ip address 192.168.1.1 255.255.255.0",
      "no shutdown",
    ],
  },

  server: {
    label: "Server Access Problem",
    severity: "Medium",
    diagnosis:
      "The server may be unreachable or its service is not responding, due to a network setting on the server, the VLAN it sits in, or a blocked path to it.",
    causes: [
      "Server IP, mask or gateway incorrect",
      "Server connected to a port in the wrong VLAN",
      "Service not running or blocked by a firewall",
      "Path from clients to the Laboratory VLAN (VLAN 40) is broken",
    ],
    solutions: [
      "Check the server's IP configuration (VLAN 40 = 192.168.40.0/24) and default gateway.",
      "Confirm the switch port for the server is in VLAN 40 and up.",
      "Ping the server from a host in VLAN 40 first, then from other VLANs.",
      "Verify the required service is running and allowed through the firewall.",
    ],
    commands: [
      "ipconfig /all",
      "ping 192.168.40.10",
      "show vlan brief",
      "show interfaces status",
      "show ip route",
    ],
  },

  general: {
    label: "General Network Problem",
    severity: "Medium",
    diagnosis:
      "Based on the details provided, this appears to be a general network connectivity issue. Provide more specific details (device type, IP configuration, VLAN or ping result) for a more precise diagnosis.",
    causes: [
      "Incorrect IP configuration",
      "Cable or interface problem",
      "VLAN or trunk misconfiguration",
      "Missing default gateway or route",
    ],
    solutions: [
      "Check physical connections and interface status.",
      "Verify IP address, subnet mask and default gateway.",
      "Verify VLAN assignments and trunk links.",
      "Test connectivity step by step with ping, starting from the device itself.",
    ],
    commands: [
      "ipconfig /all",
      "ping <default-gateway>",
      "show ip interface brief",
      "show vlan brief",
      "show interfaces trunk",
    ],
  },
};

module.exports = CATEGORY_DATA;