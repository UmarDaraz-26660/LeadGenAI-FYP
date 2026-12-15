import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Float, Text } from '@react-three/drei';
import { useRef } from 'react';
import { Group } from 'three';
import { useFrame } from '@react-three/fiber';
import { Mail, Linkedin, Twitter, Instagram, Facebook, Globe } from 'lucide-react';

function Robot() {
  const robotRef = useRef<Group>(null);
  const leftArmRef = useRef<Group>(null);
  const rightArmRef = useRef<Group>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    
    // Gentle head bobbing
    if (robotRef.current) {
      robotRef.current.position.y = Math.sin(t * 1.5) * 0.05;
    }
    
    // Typing animation for arms
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = Math.sin(t * 4) * 0.15 - 0.5;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = Math.sin(t * 4 + Math.PI) * 0.15 - 0.5;
    }
  });

  return (
    <group ref={robotRef} position={[0, -0.5, 0]}>
      {/* Head */}
      <mesh position={[0, 2, 0]}>
        <boxGeometry args={[1, 0.8, 0.8]} />
        <meshStandardMaterial color="#6366f1" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Eyes */}
      <mesh position={[-0.25, 2.1, 0.4]}>
        <sphereGeometry args={[0.12, 32, 32]} />
        <meshStandardMaterial color="#60a5fa" emissive="#60a5fa" emissiveIntensity={2} />
      </mesh>
      <mesh position={[0.25, 2.1, 0.4]}>
        <sphereGeometry args={[0.12, 32, 32]} />
        <meshStandardMaterial color="#60a5fa" emissive="#60a5fa" emissiveIntensity={2} />
      </mesh>

      {/* Antenna */}
      <mesh position={[0, 2.55, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.4]} />
        <meshStandardMaterial color="#8b5cf6" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0, 2.8, 0]}>
        <sphereGeometry args={[0.08, 32, 32]} />
        <meshStandardMaterial color="#a78bfa" emissive="#a78bfa" emissiveIntensity={1.5} />
      </mesh>

      {/* Body */}
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[1.2, 1.2, 0.8]} />
        <meshStandardMaterial color="#4f46e5" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Chest Panel */}
      <mesh position={[0, 1.3, 0.41]}>
        <boxGeometry args={[0.6, 0.6, 0.05]} />
        <meshStandardMaterial color="#7c3aed" emissive="#7c3aed" emissiveIntensity={0.3} />
      </mesh>

      {/* Left Arm - positioned for typing */}
      <group ref={leftArmRef} position={[-0.7, 1.5, 0]}>
        <mesh position={[0, -0.4, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.8]} />
          <meshStandardMaterial color="#6366f1" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.9, 0.2]}>
          <sphereGeometry args={[0.18, 32, 32]} />
          <meshStandardMaterial color="#8b5cf6" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* Right Arm - positioned for typing */}
      <group ref={rightArmRef} position={[0.7, 1.5, 0]}>
        <mesh position={[0, -0.4, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.8]} />
          <meshStandardMaterial color="#6366f1" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.9, 0.2]}>
          <sphereGeometry args={[0.18, 32, 32]} />
          <meshStandardMaterial color="#8b5cf6" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>
    </group>
  );
}

function Laptop() {
  return (
    <group position={[0, -1.2, 0.5]}>
      {/* Laptop Base */}
      <mesh position={[0, 0, 0]} rotation={[-0.05, 0, 0]}>
        <boxGeometry args={[2.5, 0.1, 1.8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      
      {/* Keyboard */}
      <mesh position={[0, 0.06, -0.2]} rotation={[-0.05, 0, 0]}>
        <boxGeometry args={[2, 0.02, 1.2]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* Laptop Screen */}
      <mesh position={[0, 1, -0.8]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[2.4, 1.5, 0.1]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>
      
      {/* Screen Display */}
      <mesh position={[0, 1, -0.75]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[2.2, 1.3, 0.02]} />
        <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function Table() {
  return (
    <group position={[0, -2.2, 0]}>
      {/* Table Top */}
      <mesh>
        <boxGeometry args={[6, 0.2, 4]} />
        <meshStandardMaterial color="#92400e" metalness={0.3} roughness={0.7} />
      </mesh>
      
      {/* Table Legs */}
      <mesh position={[-2.5, -1, -1.5]}>
        <cylinderGeometry args={[0.1, 0.1, 2]} />
        <meshStandardMaterial color="#78350f" metalness={0.2} roughness={0.8} />
      </mesh>
      <mesh position={[2.5, -1, -1.5]}>
        <cylinderGeometry args={[0.1, 0.1, 2]} />
        <meshStandardMaterial color="#78350f" metalness={0.2} roughness={0.8} />
      </mesh>
      <mesh position={[-2.5, -1, 1.5]}>
        <cylinderGeometry args={[0.1, 0.1, 2]} />
        <meshStandardMaterial color="#78350f" metalness={0.2} roughness={0.8} />
      </mesh>
      <mesh position={[2.5, -1, 1.5]}>
        <cylinderGeometry args={[0.1, 0.1, 2]} />
        <meshStandardMaterial color="#78350f" metalness={0.2} roughness={0.8} />
      </mesh>
    </group>
  );
}

function SocialMediaIcons() {
  const socialIcons = [
    { Icon: Mail, position: [-3, 2, -2], color: '#ea4335' },
    { Icon: Linkedin, position: [3, 1, -1], color: '#0a66c2' },
    { Icon: Twitter, position: [-2.5, -0.5, -2.5], color: '#1da1f2' },
    { Icon: Instagram, position: [2.8, 2.5, -3], color: '#e4405f' },
    { Icon: Facebook, position: [-3.5, 1, -1.5], color: '#1877f2' },
    { Icon: Globe, position: [3.2, -1, -2], color: '#10b981' },
  ];

  return (
    <>
      {socialIcons.map((item, index) => (
        <Float key={index} speed={2 + index * 0.3} rotationIntensity={0.5} floatIntensity={1.5}>
          <mesh position={item.position as [number, number, number]}>
            <sphereGeometry args={[0.4, 32, 32]} />
            <meshStandardMaterial 
              color={item.color} 
              emissive={item.color} 
              emissiveIntensity={0.5}
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>
        </Float>
      ))}
    </>
  );
}

export default function AnimatedRobot3D() {
  return (
    <div className="w-full h-full min-h-[500px] rounded-2xl overflow-hidden relative">
      {/* Social media icons overlay */}
      <div className="absolute top-4 left-4 flex gap-3 z-10 animate-fade-in">
        <div className="w-10 h-10 rounded-full bg-[#ea4335] flex items-center justify-center shadow-lg animate-float">
          <Mail className="w-5 h-5 text-white" />
        </div>
        <div className="w-10 h-10 rounded-full bg-[#0a66c2] flex items-center justify-center shadow-lg animate-float" style={{ animationDelay: '0.1s' }}>
          <Linkedin className="w-5 h-5 text-white" />
        </div>
        <div className="w-10 h-10 rounded-full bg-[#1da1f2] flex items-center justify-center shadow-lg animate-float" style={{ animationDelay: '0.2s' }}>
          <Twitter className="w-5 h-5 text-white" />
        </div>
      </div>
      <div className="absolute bottom-4 right-4 flex gap-3 z-10 animate-fade-in">
        <div className="w-10 h-10 rounded-full bg-[#e4405f] flex items-center justify-center shadow-lg animate-float" style={{ animationDelay: '0.3s' }}>
          <Instagram className="w-5 h-5 text-white" />
        </div>
        <div className="w-10 h-10 rounded-full bg-[#1877f2] flex items-center justify-center shadow-lg animate-float" style={{ animationDelay: '0.4s' }}>
          <Facebook className="w-5 h-5 text-white" />
        </div>
        <div className="w-10 h-10 rounded-full bg-[#10b981] flex items-center justify-center shadow-lg animate-float" style={{ animationDelay: '0.5s' }}>
          <Globe className="w-5 h-5 text-white" />
        </div>
      </div>

      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 1, 9]} />
        <OrbitControls 
          enableZoom={false} 
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 2}
          autoRotate
          autoRotateSpeed={0.5}
        />
        
        {/* Lighting */}
        <ambientLight intensity={0.6} />
        <pointLight position={[5, 5, 5]} intensity={1.2} />
        <pointLight position={[-5, 3, -5]} intensity={0.6} color="#60a5fa" />
        <spotLight position={[0, 8, 2]} angle={0.4} penumbra={1} intensity={1.5} color="#a78bfa" />
        
        {/* Scene elements */}
        <Table />
        <Laptop />
        <Robot />
        <SocialMediaIcons />
      </Canvas>
    </div>
  );
}
