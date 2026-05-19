import { useEffect, useRef } from 'react';
import './WeatherEffects.css';

function WeatherEffects({ condition }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    let animationId;
    let particles = [];
    
    const createParticles = () => {
      const particleCount = 
        condition === 'Rain' ? 150 : 
        condition === 'Snow' ? 100 : 
        condition === 'Clouds' ? 30 : 0;
      
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          speed: 2 + Math.random() * 3,
          size: condition === 'Snow' ? 3 + Math.random() * 4 : 2 + Math.random() * 3,
          opacity: 0.3 + Math.random() * 0.5
        });
      }
    };
    
    const drawParticles = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(particle => {
        if (condition === 'Rain') {
          ctx.beginPath();
          ctx.moveTo(particle.x, particle.y);
          ctx.lineTo(particle.x - 2, particle.y + 10);
          ctx.lineTo(particle.x + 2, particle.y + 10);
          ctx.fillStyle = `rgba(173, 216, 230, ${particle.opacity})`;
          ctx.fill();
        } else if (condition === 'Snow') {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size / 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
          ctx.fill();
        } else if (condition === 'Clouds') {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(100, 100, 100, ${particle.opacity * 0.3})`;
          ctx.fill();
        }
        
        particle.y += particle.speed;
        
        if (particle.y > canvas.height) {
          particle.y = 0;
          particle.x = Math.random() * canvas.width;
        }
      });
      
      animationId = requestAnimationFrame(drawParticles);
    };
    
    createParticles();
    drawParticles();
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [condition]);
  
  return <canvas ref={canvasRef} className="weather-effects-canvas" />;
}

export default WeatherEffects;