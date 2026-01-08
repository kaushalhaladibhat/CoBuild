// Fluid Cursor Effect - Two modes available
class FluidCursor {
  constructor(canvasId, mode = 'fluid') {
    this.mode = mode;
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    if (mode === 'fluid') {
      this.initFluidMode();
    } else if (mode === 'blob') {
      this.initBlobMode();
    }
  }

  initBlobMode() {
    // Simpler blob cursor mode
    const canvas = this.canvas;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const ctx = canvas.getContext('2d');
    const blobs = [];
    const blobCount = 3;
    
    // Create initial blobs
    for (let i = 0; i < blobCount; i++) {
      blobs.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: 30 + Math.random() * 40,
        opacity: 0.3 + Math.random() * 0.3,
        color: `hsl(${Math.random() * 360}, 70%, 60%)`
      });
    }
    
    let mouseX = 0;
    let mouseY = 0;
    
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'screen';
      
      blobs.forEach((blob) => {
        // Move towards mouse
        const dx = mouseX - blob.x;
        const dy = mouseY - blob.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 10) {
          blob.x += (dx / distance) * 3;
          blob.y += (dy / distance) * 3;
        }
        
        blob.x += blob.vx;
        blob.y += blob.vy;
        
        // Bounce off walls
        if (blob.x < 0 || blob.x > canvas.width) blob.vx *= -1;
        if (blob.y < 0 || blob.y > canvas.height) blob.vy *= -1;
        
        // Keep in bounds
        blob.x = Math.max(0, Math.min(canvas.width, blob.x));
        blob.y = Math.max(0, Math.min(canvas.height, blob.y));
        
        // Draw blob with glow
        ctx.fillStyle = blob.color;
        ctx.globalAlpha = blob.opacity;
        ctx.beginPath();
        ctx.arc(blob.x, blob.y, blob.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner highlight
        ctx.globalAlpha = blob.opacity * 0.5;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.arc(blob.x - blob.size / 3, blob.y - blob.size / 3, blob.size / 3, 0, Math.PI * 2);
        ctx.fill();
      });
      
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(animate);
    };
    
    animate();
    
    // Handle resize
    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    });
  }

  initFluidMode() {
    // Advanced WebGL fluid simulation
    const canvas = this.canvas;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const config = {
      SIM_RESOLUTION: 128,
      DYE_RESOLUTION: 1440,
      DENSITY_DISSIPATION: 3.5,
      VELOCITY_DISSIPATION: 2,
      PRESSURE: 0.1,
      PRESSURE_ITERATIONS: 20,
      CURL: 3,
      SPLAT_RADIUS: 0.2,
      SPLAT_FORCE: 6000,
      SHADING: true,
      COLOR_UPDATE_SPEED: 10,
      BACK_COLOR: { r: 0, g: 0, b: 0 },
      TRANSPARENT: true,
    };

    class Pointer {
      constructor() {
        this.id = -1;
        this.texcoordX = 0;
        this.texcoordY = 0;
        this.prevTexcoordX = 0;
        this.prevTexcoordY = 0;
        this.deltaX = 0;
        this.deltaY = 0;
        this.down = false;
        this.moved = false;
        this.color = [0, 0, 0];
      }
    }

    const pointers = [new Pointer()];

    // Get WebGL context
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      console.warn('WebGL not supported, using blob mode instead');
      this.mode = 'blob';
      this.initBlobMode();
      return;
    }

    const isWebGL2 = !!canvas.getContext('webgl2');
    gl.clearColor(0, 0, 0, 1);

    // Compile shader helper
    const compileShader = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
      }
      return shader;
    };

    const baseVert = compileShader(gl.VERTEX_SHADER, `
      precision highp float;
      attribute vec2 aPosition;
      varying vec2 vUv;
      void main() {
        vUv = aPosition * 0.5 + 0.5;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `);

    const copyFrag = compileShader(gl.FRAGMENT_SHADER, `
      precision mediump float;
      varying vec2 vUv;
      uniform sampler2D uTexture;
      void main() {
        gl_FragColor = texture2D(uTexture, vUv);
      }
    `);

    const splatFrag = compileShader(gl.FRAGMENT_SHADER, `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uTarget;
      uniform float aspectRatio;
      uniform vec3 color;
      uniform vec2 point;
      uniform float radius;
      void main() {
        vec2 p = vUv - point.xy;
        p.x *= aspectRatio;
        vec3 splat = exp(-dot(p, p) / radius) * color;
        vec3 base = texture2D(uTarget, vUv).xyz;
        gl_FragColor = vec4(base + splat, 1.0);
      }
    `);

    const createProgram = (vShader, fShader) => {
      const program = gl.createProgram();
      gl.attachShader(program, vShader);
      gl.attachShader(program, fShader);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error(gl.getProgramInfoLog(program));
      }
      return program;
    };

    const copyProgram = createProgram(baseVert, copyFrag);
    const splatProgram = createProgram(baseVert, splatFrag);

    // Setup buffers
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);

    // Create textures
    let dye = null;
    let velocity = null;

    const createTexture = (w, h) => {
      gl.activeTexture(gl.TEXTURE0);
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      return { texture, width: w, height: h };
    };

    dye = createTexture(canvas.width, canvas.height);
    velocity = createTexture(config.SIM_RESOLUTION, config.SIM_RESOLUTION);

    const blit = (target) => {
      gl.viewport(0, 0, target.width, target.height);
      gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    };

    const splat = (x, y, dx, dy, color) => {
      gl.useProgram(splatProgram);
      gl.uniform1i(gl.getUniformLocation(splatProgram, 'uTarget'), 0);
      gl.uniform1f(gl.getUniformLocation(splatProgram, 'aspectRatio'), canvas.width / canvas.height);
      gl.uniform2f(gl.getUniformLocation(splatProgram, 'point'), x, y);
      gl.uniform3f(gl.getUniformLocation(splatProgram, 'color'), color[0], color[1], color[2]);
      gl.uniform1f(gl.getUniformLocation(splatProgram, 'radius'), 0.002);
      
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, dye.texture);
      blit(dye);
    };

    const generateColor = () => {
      const hue = Math.random();
      const sat = 1.0;
      const val = 1.0;
      
      const h = hue * 6;
      const x = val * (1 - sat);
      const y = val * (1 - sat * (h % 1));
      const z = val * (1 - sat * (1 - h % 1));
      
      let r, g, b;
      const i = Math.floor(h);
      switch (i % 6) {
        case 0: [r, g, b] = [val, z, x]; break;
        case 1: [r, g, b] = [y, val, x]; break;
        case 2: [r, g, b] = [x, val, z]; break;
        case 3: [r, g, b] = [x, y, val]; break;
        case 4: [r, g, b] = [z, x, val]; break;
        case 5: [r, g, b] = [val, x, y]; break;
      }
      
      return [r * 0.15, g * 0.15, b * 0.15];
    };

    const scaleByPixelRatio = (input) => {
      const pixelRatio = window.devicePixelRatio || 1;
      return Math.floor(input * pixelRatio);
    };

    const update = () => {
      gl.useProgram(copyProgram);
      gl.uniform1i(gl.getUniformLocation(copyProgram, 'uTexture'), 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, dye.texture);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      blit(dye);
      
      requestAnimationFrame(update);
    };

    // Mouse events
    window.addEventListener('mousemove', (e) => {
      const pointer = pointers[0];
      const posX = scaleByPixelRatio(e.clientX);
      const posY = scaleByPixelRatio(e.clientY);
      
      pointer.prevTexcoordX = pointer.texcoordX;
      pointer.prevTexcoordY = pointer.texcoordY;
      pointer.texcoordX = posX / canvas.width;
      pointer.texcoordY = 1.0 - posY / canvas.height;
      pointer.deltaX = pointer.texcoordX - pointer.prevTexcoordX;
      pointer.deltaY = pointer.texcoordY - pointer.prevTexcoordY;
      pointer.moved = Math.abs(pointer.deltaX) > 0 || Math.abs(pointer.deltaY) > 0;
      
      if (pointer.moved) {
        splat(pointer.texcoordX, pointer.texcoordY, pointer.deltaX * config.SPLAT_FORCE, pointer.deltaY * config.SPLAT_FORCE, pointer.color);
      }
    });

    window.addEventListener('mousedown', (e) => {
      const pointer = pointers[0];
      const posX = scaleByPixelRatio(e.clientX);
      const posY = scaleByPixelRatio(e.clientY);
      
      pointer.down = true;
      pointer.texcoordX = posX / canvas.width;
      pointer.texcoordY = 1.0 - posY / canvas.height;
      pointer.color = generateColor();
      
      const color = generateColor();
      color[0] *= 10;
      color[1] *= 10;
      color[2] *= 10;
      splat(pointer.texcoordX, pointer.texcoordY, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 30, color);
    });

    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      dye = createTexture(canvas.width, canvas.height);
    });

    update();
  }

  switchMode(newMode) {
    if (newMode !== this.mode) {
      this.mode = newMode;
      const canvas = this.canvas;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      if (newMode === 'blob') {
        this.initBlobMode();
      } else if (newMode === 'fluid') {
        this.initFluidMode();
      }
    }
  }
}

// Export for use
window.FluidCursor = FluidCursor;
