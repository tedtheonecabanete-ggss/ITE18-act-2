import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import * as dat from 'lil-gui'

// Debug GUI (optional)
const gui = new dat.GUI()

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()
scene.fog = new THREE.FogExp2('#0a0a1a', 0.08) // dark blue fog for depth

/**
 * Texture Loader
 */
const textureLoader = new THREE.TextureLoader()
const brickTexture = textureLoader.load('https://threejs.org/examples/textures/brick_diffuse.jpg')
const grassTexture = textureLoader.load('https://threejs.org/examples/textures/terrain/grasslight-big.jpg')
grassTexture.wrapS = grassTexture.wrapT = THREE.RepeatWrapping
grassTexture.repeat.set(6, 6)

/**
 * House Group
 */
const house = new THREE.Group()
scene.add(house)

// Walls
const walls = new THREE.Mesh(
    new THREE.BoxGeometry(3, 2.5, 3),
    new THREE.MeshStandardMaterial({ map: brickTexture })
)
walls.position.y = 1.25
house.add(walls)

// Roof
const roof = new THREE.Mesh(
    new THREE.ConeGeometry(3.5, 1.2, 4),
    new THREE.MeshStandardMaterial({ color: '#3a1d0f' })
)
roof.position.y = 3
roof.rotation.y = Math.PI / 4
house.add(roof)

// Door
const door = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 2),
    new THREE.MeshStandardMaterial({ color: '#ff0033', emissive: '#ff0040', emissiveIntensity: 2 })
)
door.position.set(0, 1, 1.51)
house.add(door)

// Spheres near door
const sphereMat = new THREE.MeshStandardMaterial({ color: '#cc66ff', roughness: 0.6 })
const sphereLeft = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 32), sphereMat)
sphereLeft.position.set(-1, 0.5, 1.8)
house.add(sphereLeft)

const sphereRight = sphereLeft.clone()
sphereRight.position.x = 1
house.add(sphereRight)

/**
 * Graves
 */
const graves = new THREE.Group()
scene.add(graves)

const graveGeometry = new THREE.BoxGeometry(0.6, 0.8, 0.2)
const graveMaterial = new THREE.MeshStandardMaterial({ color: '#b0b0b0', roughness: 1 })

for (let i = 0; i < 30; i++) {
    const angle = Math.random() * Math.PI * 2
    const radius = 4 + Math.random() * 4
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius

    const grave = new THREE.Mesh(graveGeometry, graveMaterial)
    grave.position.set(x, 0.3, z)
    grave.rotation.y = (Math.random() - 0.5) * 0.4
    grave.rotation.z = (Math.random() - 0.5) * 0.2
    grave.castShadow = true
    graves.add(grave)
}

/**
 * Floor
 */
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(25, 25),
    new THREE.MeshStandardMaterial({ map: grassTexture })
)
floor.rotation.x = -Math.PI * 0.5
scene.add(floor)

/**
 * Lights
 */
const ambientLight = new THREE.AmbientLight('#ffffff', 0.25)
scene.add(ambientLight)

// Moonlight (soft white)
const moonLight = new THREE.DirectionalLight('#b9d5ff', 0.3)
moonLight.position.set(4, 6, -2)
scene.add(moonLight)

// Red light from door
const doorLight = new THREE.PointLight('#ff0080', 2.5, 8)
doorLight.position.set(0, 1.8, 2.5)
scene.add(doorLight)

// Pink-purple light near left side graves
const magentaLight = new THREE.PointLight('#ff33cc', 1.5, 10)
magentaLight.position.set(-1.5, 1.2, 3)
scene.add(magentaLight)

// Blue light far back right
const blueLight = new THREE.PointLight('#00ffff', 0.7, 12)
blueLight.position.set(4, 1.5, -3)
scene.add(blueLight)

// Yellowish-green light far right background
const yellowLight = new THREE.PointLight('#ffff80', 0.5, 15)
yellowLight.position.set(-5, 1.5, -3)
scene.add(yellowLight)

/**
 * Camera
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.set(6, 2.5, 6.5)
scene.add(camera)

/**
 * Controls
 */
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.target.set(0, 1.2, 0)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({ canvas })
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setClearColor('#0a0a1a')
renderer.shadowMap.enabled = true

/**
 * Resize Handler
 */
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Animate
 */
const clock = new THREE.Clock()
const tick = () => {
    const elapsedTime = clock.getElapsedTime()

    // Gentle flicker effect on door light
    doorLight.intensity = 2.2 + Math.sin(elapsedTime * 3) * 0.2

    controls.update()
    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}

tick()
