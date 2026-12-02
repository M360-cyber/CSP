import React, { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

/* =========================================================
   DEVICE
========================================================= */

function Device({
  position,
  type,
  label,
  ip,
  vlan,
  color,
}) {
  const group = useRef();

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.position.y =
        position[1] + Math.sin(clock.elapsedTime * 2) * 0.015;
    }
  });

  return (
    <group ref={group} position={position}>

      {/* Main device */}
      <mesh castShadow receiveShadow>
        {type === "Router" && (
          <boxGeometry args={[2.2, 0.7, 1.4]} />
        )}

        {type === "Switch" && (
          <boxGeometry args={[2.5, 0.55, 1.1]} />
        )}

        {type === "Server" && (
          <boxGeometry args={[1.5, 2.3, 1.2]} />
        )}

        {type === "PC" && (
          <boxGeometry args={[1.3, 0.85, 0.9]} />
        )}

        <meshStandardMaterial
          color={color}
          metalness={0.35}
          roughness={0.35}
        />
      </mesh>

      {/* Router ports */}
      {type === "Router" && (
        <>
          <mesh position={[-0.65, 0, 0.72]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={2}
            />
          </mesh>

          <mesh position={[0, 0, 0.72]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={2}
            />
          </mesh>

          <mesh position={[0.65, 0, 0.72]}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={2}
            />
          </mesh>
        </>
      )}

      {/* Switch ports */}
      {type === "Switch" && (
        <>
          {[-0.8, -0.4, 0, 0.4, 0.8].map((x, index) => (
            <mesh key={index} position={[x, 0, 0.57]}>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshStandardMaterial
                color="#22c55e"
                emissive="#22c55e"
                emissiveIntensity={2}
              />
            </mesh>
          ))}
        </>
      )}

      {/* Server rack lights */}
      {type === "Server" && (
        <>
          <mesh position={[0, 0.65, 0.62]}>
            <boxGeometry args={[0.9, 0.12, 0.05]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={2}
            />
          </mesh>

          <mesh position={[0, 0.3, 0.62]}>
            <boxGeometry args={[0.9, 0.12, 0.05]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={2}
            />
          </mesh>

          <mesh position={[0, -0.05, 0.62]}>
            <boxGeometry args={[0.9, 0.12, 0.05]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={2}
            />
          </mesh>

          <mesh position={[0, -0.4, 0.62]}>
            <boxGeometry args={[0.9, 0.12, 0.05]} />
            <meshStandardMaterial
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={2}
            />
          </mesh>
        </>
      )}

      {/* PC monitor */}
      {type === "PC" && (
        <>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[1.15, 0.7, 0.08]} />
            <meshStandardMaterial
              color="#111827"
              metalness={0.2}
            />
          </mesh>

          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.15, 0.25, 0.15]} />
            <meshStandardMaterial color="#111827" />
          </mesh>

          <mesh position={[0, 0.13, 0]}>
            <boxGeometry args={[0.55, 0.08, 0.35]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        </>
      )}

      {/* Device name */}
      <Text
        position={[0, type === "Server" ? -1.45 : -1.05, 0]}
        fontSize={0.28}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>

      {/* IP */}
      <Text
        position={[0, type === "Server" ? -1.78 : -1.35, 0]}
        fontSize={0.16}
        color="#93c5fd"
        anchorX="center"
        anchorY="middle"
      >
        {ip}
      </Text>

      {/* VLAN */}
      {vlan && (
        <Text
          position={[0, type === "Server" ? -2.05 : -1.62, 0]}
          fontSize={0.15}
          color="#facc15"
          anchorX="center"
          anchorY="middle"
        >
          {vlan}
        </Text>
      )}

      {/* Online status */}
      <Text
        position={[0, type === "Server" ? -2.3 : -1.9, 0]}
        fontSize={0.13}
        color="#22c55e"
        anchorX="center"
        anchorY="middle"
      >
        ONLINE
      </Text>

    </group>
  );
}


/* =========================================================
   CONNECTION
========================================================= */

function Connection({ start, end }) {

  const startVector = new THREE.Vector3(...start);
  const endVector = new THREE.Vector3(...end);

  const direction = new THREE.Vector3()
    .subVectors(endVector, startVector);

  const length = direction.length();

  const midpoint = new THREE.Vector3()
    .addVectors(startVector, endVector)
    .multiplyScalar(0.5);

  const quaternion = new THREE.Quaternion();

  quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize()
  );

  return (
    <mesh
      position={midpoint}
      quaternion={quaternion}
    >
      <cylinderGeometry
        args={[0.035, 0.035, length, 10]}
      />

      <meshStandardMaterial
        color="#64748b"
        emissive="#1e293b"
        emissiveIntensity={0.5}
      />
    </mesh>
  );
}


/* =========================================================
   ANIMATED PACKET
========================================================= */

function Packet({
  start,
  end,
  delay = 0,
  speed = 0.5,
}) {

  const ref = useRef();

  const progress = useRef(delay);

  useFrame((_, delta) => {

    progress.current += delta * speed;

    if (progress.current > 1) {
      progress.current = 0;
    }

    const t = progress.current;

    const x =
      start[0] +
      (end[0] - start[0]) * t;

    const y =
      start[1] +
      (end[1] - start[1]) * t;

    const z =
      start[2] +
      (end[2] - start[2]) * t;

    if (ref.current) {
      ref.current.position.set(x, y, z);
    }

  });

  return (
    <mesh ref={ref}>

      <sphereGeometry args={[0.14, 16, 16]} />

      <meshStandardMaterial
        color="#facc15"
        emissive="#facc15"
        emissiveIntensity={3}
      />

    </mesh>
  );
}


/* =========================================================
   NETWORK SCENE
========================================================= */

function NetworkScene({ packets }) {

  /* -------------------------------
     NETWORK POSITIONS
  -------------------------------- */

  const router = [0, 5.5, 0];

  const coreSwitch = [0, 3.2, 0];

  const adminSwitch = [-5, 1.5, 0];

  const facultySwitch = [0, 1.5, 0];

  const studentSwitch = [5, 1.5, 0];

  const server = [0, -1.0, -2.8];

  const adminPC = [-6.5, -1.2, 1.8];

  const facultyPC1 = [-2.3, -1.2, 2.2];

  const facultyPC2 = [2.3, -1.2, 2.2];

  const studentPC1 = [4.2, -1.2, 2.2];

  const studentPC2 = [7.0, -1.2, 2.2];


  return (
    <>

      {/* LIGHTING */}

      <ambientLight intensity={1.5} />

      <directionalLight
        position={[8, 12, 8]}
        intensity={2.5}
        castShadow
      />

      <pointLight
        position={[0, 5, 4]}
        intensity={2}
      />


      {/* ROUTER */}

      <Device
        position={router}
        type="Router"
        label="MAIN ROUTER"
        ip="192.168.1.1"
        vlan="INTER-VLAN ROUTING"
        color="#ef4444"
      />


      {/* CORE SWITCH */}

      <Device
        position={coreSwitch}
        type="Switch"
        label="CORE SWITCH"
        ip="192.168.1.2"
        vlan="VLAN 10 / 20 / 30 / 40"
        color="#2563eb"
      />


      {/* DEPARTMENT SWITCHES */}

      <Device
        position={adminSwitch}
        type="Switch"
        label="ADMIN SWITCH"
        ip="192.168.10.2"
        vlan="VLAN 10"
        color="#2563eb"
      />

      <Device
        position={facultySwitch}
        type="Switch"
        label="FACULTY SWITCH"
        ip="192.168.20.2"
        vlan="VLAN 20"
        color="#2563eb"
      />

      <Device
        position={studentSwitch}
        type="Switch"
        label="STUDENT SWITCH"
        ip="192.168.30.2"
        vlan="VLAN 30"
        color="#2563eb"
      />


      {/* SERVER */}

      <Device
        position={server}
        type="Server"
        label="CAMPUS SERVER"
        ip="192.168.40.10"
        vlan="VLAN 40"
        color="#9333ea"
      />


      {/* PCS */}

      <Device
        position={adminPC}
        type="PC"
        label="ADMIN PC"
        ip="192.168.10.10"
        vlan="VLAN 10"
        color="#22c55e"
      />

      <Device
        position={facultyPC1}
        type="PC"
        label="FACULTY PC 1"
        ip="192.168.20.10"
        vlan="VLAN 20"
        color="#22c55e"
      />

      <Device
        position={facultyPC2}
        type="PC"
        label="FACULTY PC 2"
        ip="192.168.20.11"
        vlan="VLAN 20"
        color="#22c55e"
      />

      <Device
        position={studentPC1}
        type="PC"
        label="STUDENT PC 1"
        ip="192.168.30.10"
        vlan="VLAN 30"
        color="#22c55e"
      />

      <Device
        position={studentPC2}
        type="PC"
        label="STUDENT PC 2"
        ip="192.168.30.11"
        vlan="VLAN 30"
        color="#22c55e"
      />


      {/* CONNECTIONS */}

      <Connection
        start={router}
        end={coreSwitch}
      />

      <Connection
        start={coreSwitch}
        end={adminSwitch}
      />

      <Connection
        start={coreSwitch}
        end={facultySwitch}
      />

      <Connection
        start={coreSwitch}
        end={studentSwitch}
      />

      <Connection
        start={coreSwitch}
        end={server}
      />

      <Connection
        start={adminSwitch}
        end={adminPC}
      />

      <Connection
        start={facultySwitch}
        end={facultyPC1}
      />

      <Connection
        start={facultySwitch}
        end={facultyPC2}
      />

      <Connection
        start={studentSwitch}
        end={studentPC1}
      />

      <Connection
        start={studentSwitch}
        end={studentPC2}
      />


      {/* PACKETS */}

      {packets && (
        <>

          <Packet
            start={adminPC}
            end={adminSwitch}
            speed={0.6}
          />

          <Packet
            start={adminSwitch}
            end={coreSwitch}
            speed={0.5}
            delay={0.3}
          />

          <Packet
            start={facultyPC1}
            end={facultySwitch}
            speed={0.7}
            delay={0.2}
          />

          <Packet
            start={facultySwitch}
            end={coreSwitch}
            speed={0.5}
            delay={0.5}
          />

          <Packet
            start={studentPC1}
            end={studentSwitch}
            speed={0.7}
            delay={0.4}
          />

          <Packet
            start={studentSwitch}
            end={coreSwitch}
            speed={0.5}
            delay={0.7}
          />

          <Packet
            start={coreSwitch}
            end={server}
            speed={0.4}
            delay={0.2}
          />

          <Packet
            start={coreSwitch}
            end={router}
            speed={0.4}
            delay={0.6}
          />

        </>
      )}

    </>
  );
}


/* =========================================================
   MAIN COMPONENT
========================================================= */

function NetworkTopology() {

  const [packets, setPackets] = useState(true);

  return (

    <div
      style={{
        width: "100%",
        height: "850px",
        background:
          "linear-gradient(135deg,#020617,#0f172a,#020617)",
        borderRadius: "20px",
        overflow: "hidden",
        position: "relative",
      }}
    >

      {/* HEADER */}

      <div
        style={{
          position: "absolute",
          top: "20px",
          left: "30px",
          zIndex: 20,
          color: "white",
        }}
      >

        <h2
          style={{
            margin: 0,
            fontWeight: "700",
          }}
        >
          Secure Campus Network
        </h2>

        <p
          style={{
            marginTop: "5px",
            color: "#93c5fd",
          }}
        >
          Real-Time 3D Network Topology
        </p>

      </div>


      {/* PACKET BUTTON */}

      <button
        onClick={() => setPackets(!packets)}
        style={{
          position: "absolute",
          top: "25px",
          right: "30px",
          zIndex: 20,
          padding: "12px 20px",
          borderRadius: "10px",
          border: "none",
          cursor: "pointer",
          background: packets
            ? "#dc2626"
            : "#16a34a",
          color: "white",
          fontWeight: "bold",
          fontSize: "14px",
        }}
      >
        {packets
          ? "Stop Packet Flow"
          : "Start Packet Flow"}
      </button>


      {/* VLAN INFORMATION */}

      <div
        style={{
          position: "absolute",
          left: "25px",
          bottom: "25px",
          zIndex: 20,
          background: "rgba(15,23,42,0.92)",
          color: "white",
          padding: "18px",
          borderRadius: "12px",
          width: "240px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
        }}
      >

        <h5 style={{ marginTop: 0 }}>
          VLAN Configuration
        </h5>

        <div>VLAN 10 — Administration</div>
        <div>VLAN 20 — Faculty</div>
        <div>VLAN 30 — Students</div>
        <div>VLAN 40 — Servers</div>

      </div>


      {/* DEVICE COUNT */}

      <div
        style={{
          position: "absolute",
          right: "25px",
          bottom: "25px",
          zIndex: 20,
          background: "rgba(15,23,42,0.92)",
          color: "white",
          padding: "18px 25px",
          borderRadius: "12px",
          textAlign: "center",
        }}
      >

        <div
          style={{
            fontSize: "30px",
            fontWeight: "bold",
            color: "#22c55e",
          }}
        >
          11
        </div>

        <div>
          Network Devices
        </div>

      </div>


      {/* CANVAS */}

      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{
          antialias: true,
        }}
      >

        <PerspectiveCamera
          makeDefault
          position={[0, 4, 18]}
          fov={48}
        />

        <NetworkScene
          packets={packets}
        />

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={8}
          maxDistance={35}
          target={[0, 1.5, 0]}
        />

        {/* FLOOR */}

        <gridHelper
          args={[24, 24]}
          position={[0, -2.3, 0]}
        />

      </Canvas>

    </div>
  );
}

export default NetworkTopology;