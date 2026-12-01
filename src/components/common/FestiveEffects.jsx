import React, { useEffect, useRef } from 'react';

const FestiveEffects = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const now = new Date();
    const month = now.getMonth();
    const day = now.getDate();
    const showSnow = month === 11 && day >= 1 && day <= 26;
    const showFireworks = (month === 11 && day === 31) || (month === 0 && day <= 1);

    if (!showSnow && !showFireworks) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let animationFrameId;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let snowflakes = [];
    let fireworks = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * pixelRatio;
      canvas.height = height * pixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const createSnowflake = (fromTop = true) => ({
      x: Math.random() * width,
      y: fromTop ? -20 : Math.random() * height,
      radius: 1.5 + Math.random() * 3.5,
      speed: 0.35 + Math.random() * 1.15,
      drift: -0.45 + Math.random() * 0.9,
      opacity: 0.45 + Math.random() * 0.5
    });

    if (showSnow) {
      const count = Math.min(85, Math.max(40, Math.floor(width / 18)));
      snowflakes = Array.from({ length: count }, () => createSnowflake(false));
    }

    const colors = ['#ffd166', '#ef476f', '#06d6a0', '#ffffff', '#58a6ff'];

    const createFirework = () => {
      const originX = width * (0.15 + Math.random() * 0.7);
      const originY = height * (0.12 + Math.random() * 0.35);
      const color = colors[Math.floor(Math.random() * colors.length)];
      const particles = Array.from({ length: 42 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 42 + Math.random() * 0.12;
        const velocity = 1.5 + Math.random() * 3.2;
        return {
          x: originX,
          y: originY,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          alpha: 1,
          size: 1.2 + Math.random() * 1.8
        };
      });
      return { particles, color };
    };

    let nextFirework = 0;

    const animate = (timestamp) => {
      context.clearRect(0, 0, width, height);

      if (showSnow) {
        snowflakes.forEach((flake, index) => {
          flake.y += flake.speed;
          flake.x += flake.drift + Math.sin(timestamp * 0.0008 + index) * 0.18;

          if (flake.y > height + 10 || flake.x < -20 || flake.x > width + 20) {
            snowflakes[index] = createSnowflake(true);
          } else {
            context.beginPath();
            context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
            context.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
            context.fill();
          }
        });
      }

      if (showFireworks) {
        if (timestamp > nextFirework) {
          fireworks.push(createFirework());
          nextFirework = timestamp + 850 + Math.random() * 900;
        }

        fireworks = fireworks.filter((firework) => {
          let active = false;

          firework.particles.forEach((particle) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.025;
            particle.vx *= 0.992;
            particle.alpha -= 0.012;

            if (particle.alpha > 0) {
              active = true;
              context.beginPath();
              context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
              context.fillStyle = `${firework.color}${Math.max(0, Math.floor(particle.alpha * 255)).toString(16).padStart(2, '0')}`;
              context.fill();
            }
          });

          return active;
        });
      }

      animationFrameId = window.requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener('resize', resize);
    animationFrameId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 9998
      }}
    />
  );
};

export default FestiveEffects;
