// CyberpunkCity.jsx
import React, { useRef } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Stars, OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";

// Texture URLs matching your files
const earthTextureUrl = "/textures/2k_earth_nightmap.jpg";
// --- THIS IS THE FIX ---
// Changed the filename to match the file in your project folder.
const earthAtmosphereUrl = "/textures/undefined_earth_atmosphere.png"; 
const marsTextureUrl = "/textures/2k_mars.jpg";
const jupiterTextureUrl = "/textures/2k_jupiter.jpg";

// A component for our textured planets
function Planet({ textureUrl, atmosphereUrl, size, distance, speed }) {
  const planetRef = useRef();

  // We create an array of URLs to load and filter out any that are undefined.
  // This way, useLoader is always called at the top level with a valid array.
  const urlsToLoad = [textureUrl, atmosphereUrl].filter(Boolean);
  const [texture, atmosphereTexture] = useLoader(THREE.TextureLoader, urlsToLoad);
  // 'texture' will always be the planet's texture.
  // 'atmosphereTexture' will be the atmosphere's texture, or undefined if its URL wasn't provided.

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed;
    planetRef.current.position.x = Math.cos(t) * distance;
    planetRef.current.position.z = Math.sin(t) * distance;
    planetRef.current.rotation.y += 0.005;
  });

  return (
    <mesh ref={planetRef} castShadow receiveShadow>
      <sphereGeometry args={[size, 32, 32]} />
      <meshStandardMaterial map={texture} />
      {/* This conditional rendering is now safe because it's not inside a hook */}
      {atmosphereTexture && (
        <mesh>
          <sphereGeometry args={[size + 0.1, 32, 32]} />
          <meshBasicMaterial map={atmosphereTexture} transparent opacity={0.4} />
        </mesh>
      )}
    </mesh>
  );
}

// A component for our glowing sun
function Sun() {
  return (
    <mesh>
      <sphereGeometry args={[20, 32, 32]} />
      <meshStandardMaterial
        color="white"
        emissive="yellow"
        emissiveIntensity={4}
      />
      <pointLight castShadow intensity={5} distance={500} />
    </mesh>
  );
}

export default function SolarSystem() {
  return (
    <Canvas shadows camera={{ position: [0, 50, 200], fov: 60 }}>
      <color attach="background" args={['#000000']} />
      <OrbitControls />

      <ambientLight intensity={0.1} />
      
      <Stars radius={300} depth={50} count={20000} factor={7} saturation={0} fade speed={1} />

      <Sun />

      {/* Note how only Earth gets the 'atmosphereUrl' prop */}
      <Planet textureUrl={earthTextureUrl} atmosphereUrl={earthAtmosphereUrl} size={8} distance={80} speed={0.3} />
      <Planet textureUrl={marsTextureUrl} size={5} distance={130} speed={0.2} />
      <Planet textureUrl={jupiterTextureUrl} size={12} distance={200} speed={0.1} />

      <EffectComposer>
        <Bloom
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          height={300}
          intensity={1.5}
        />
      </EffectComposer>
    </Canvas>
  );
}