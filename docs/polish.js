const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const stage = document.querySelector('.polish-stage')
const photo = stage.querySelector('img')
const canvas = stage.querySelector('canvas')
const replay = document.querySelector('.replay')

const vertexSource = `
  attribute vec2 position;
  varying vec2 uv;

  void main() {
    uv = (position + 1.0) * 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`

const fragmentSource = `
  precision mediump float;
  uniform sampler2D photo;
  uniform vec2 crop;
  uniform float progress;
  varying vec2 uv;

  void main() {
    // Several bristle ridges shape the meniscus as the brush travels.
    float head = mix(-0.12, 1.14, progress);
    float along = head - uv.x;
    float path = 0.22 + uv.x * 0.57 + sin(uv.x * 6.0) * 0.047;
    float crosswise = uv.y - path;
    float bristles = sin(crosswise * 245.0 + uv.x * 5.0) * 0.003;
    float roundedTip = crosswise * crosswise * 2.8;
    float edge = along - roundedTip + bristles;
    float wet = exp(-crosswise * crosswise * 68.0)
      * smoothstep(-0.025, 0.037, edge)
      * (1.0 - smoothstep(0.09, 0.58, along));
    float ridge = exp(-abs(edge) * 59.0) * wet;
    float striation = sin(crosswise * 135.0 + uv.x * 4.0) * 0.5 + 0.5;
    float finish = 1.0 - smoothstep(0.83, 1.0, progress);

    // Offset the photograph's sampling coordinates through the wet layer.
    vec2 flow = vec2(0.028 + 0.013 * striation, -crosswise * 0.35);
    vec2 sampleUv = (uv - 0.5 - flow * wet * finish) * crop + 0.5;
    vec3 colour = texture2D(photo, sampleUv).rgb;
    vec3 pigment = vec3(0.58, 0.025, 0.19);
    colour = mix(colour, pigment + colour * 0.22, wet * 0.61 * finish);
    colour += vec3(1.0, 0.69, 0.75) * (ridge * 0.58 + striation * wet * 0.07) * finish;
    gl_FragColor = vec4(colour, 1.0);
  }
`

function createShader(gl, type, source) {
  const shader = gl.createShader(type)
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
  gl.deleteShader(shader)
  return null
}

function createRenderer() {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
  if (!gl) return null

  const vertex = createShader(gl, gl.VERTEX_SHADER, vertexSource)
  const fragment = createShader(gl, gl.FRAGMENT_SHADER, fragmentSource)
  if (!vertex || !fragment) return null

  const program = gl.createProgram()
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const vertices = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const crop = gl.getUniformLocation(program, 'crop')
  const progress = gl.getUniformLocation(program, 'progress')
  let currentImage

  return (amount) => {
    if (currentImage !== photo.currentSrc && photo.complete && photo.naturalWidth) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo)
      currentImage = photo.currentSrc
    }
    const width = stage.clientWidth
    const height = stage.clientHeight
    const ratio = Math.min(devicePixelRatio || 1, 1.5, 1300 / Math.max(width, height))
    const pixelsWide = Math.round(width * ratio)
    const pixelsHigh = Math.round(height * ratio)
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide
      canvas.height = pixelsHigh
      gl.viewport(0, 0, pixelsWide, pixelsHigh)
    }
    const scale = (width / height) / (photo.naturalWidth / photo.naturalHeight)
    gl.uniform2f(crop, Math.min(1, scale), Math.min(1, 1 / scale))
    gl.uniform1f(progress, amount)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

let draw
let frame
let ready = false
let started = false

function stopStroke() {
  cancelAnimationFrame(frame)
  canvas.hidden = true
}

function playStroke() {
  if (!draw || reduceMotion.matches || document.hidden) return
  stopStroke()
  let start
  function animate(now) {
    start ??= now
    const progress = (now - start) / 1500
    if (progress >= 1) {
      stopStroke()
      return
    }
    draw(progress)
    canvas.hidden = false
    frame = requestAnimationFrame(animate)
  }
  frame = requestAnimationFrame(animate)
}

const entryObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting || !ready || started || reduceMotion.matches) return
  started = true
  entryObserver.disconnect()
  playStroke()
}, { threshold: 0.45 })

async function enableStroke() {
  if (reduceMotion.matches) {
    stopStroke()
    replay.hidden = true
    return
  }
  try {
    await photo.decode()
    if (reduceMotion.matches) return
    draw ??= createRenderer()
    if (!draw) return
    ready = true
    replay.hidden = false
    if (!started) entryObserver.observe(stage)
  } catch {
    stopStroke()
    replay.hidden = true
  }
}

canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault()
  stopStroke()
  ready = false
  draw = null
  replay.hidden = true
  entryObserver.disconnect()
})
canvas.addEventListener('webglcontextrestored', enableStroke)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopStroke()
})
replay.addEventListener('click', playStroke)
reduceMotion.addEventListener('change', enableStroke)
enableStroke()
