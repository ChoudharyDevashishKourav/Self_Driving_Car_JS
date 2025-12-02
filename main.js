const carCanvas = document.getElementById("carCanvas");
carCanvas.width = 200;
const networkCanvas = document.getElementById("networkCanvas");
networkCanvas.width = 300;
const trainedinfoforbackup = {
  levels: [
    {
      inputs: [
        0.8472719156839843, 0.7682524312820429, 0.2985261009178478, 0, 0,
      ],
      outputs: [1, 1, 0, 0, 1, 1],
      biases: [
        -0.0742551940281912, -0.15239357980709872, 0.42151536069901974,
        -0.005034818383561214, -0.39997331823418636, 0.09678064001955963,
      ],
      weights: [
        [
          0.30570882518541953, -0.00829671843062621, 0.25016568194555866,
          0.18464189935596165, 0.18709389513509073, 0.1254633172091835,
        ],
        [
          0.3586534919109846, -0.07851068211944076, -0.2461526778002366,
          -0.3046012706214944, -0.10996259678399145, 0.1161679157899581,
        ],
        [
          0.17315143211022635, 0.1245070299121253, 0.23773235343389437,
          0.09179532727447548, -0.10944881715495577, -0.12791837368426184,
        ],
        [
          -0.26273972801762513, -0.039333554986471356, 0.16977950960727176,
          0.39103601023973067, -0.008558510976768713, -0.03003952034303861,
        ],
        [
          -0.2857068020885066, 0.034481759351981084, -0.059391806236888126,
          -0.40287868767823, 0.020112370394724202, -0.4131744556465669,
        ],
      ],
    },
    {
      inputs: [1, 1, 0, 0, 1, 1],
      outputs: [1, 1, 1, 0],
      biases: [
        -0.18540705555373146, 0.03839779302706224, -0.16850742687958598,
        0.45564580860947745,
      ],
      weights: [
        [
          0.13030598454257247, -0.2022484406900363, 0.17107366434476245,
          -0.1814204367483478,
        ],
        [
          -0.03991462716263616, -0.03334499098479158, 0.0017730209681840262,
          -0.12277002304915915,
        ],
        [
          0.016605654505150953, 0.2913152290922845, -0.008423333888960518,
          -0.2705065142111672,
        ],
        [
          -0.4038122296892925, -0.022197178878295087, -0.2665566994863849,
          -0.10460288416498172,
        ],
        [
          0.23281375053668008, 0.1639355753561183, -0.09853619595072172,
          -0.003435912320456272,
        ],
        [
          -0.3135102154947541, 0.2775145115671701, -0.05110869297090377,
          -0.07195964474115082,
        ],
      ],
    },
  ],
};
const carCtx = carCanvas.getContext("2d");
const networkCtx = networkCanvas.getContext("2d");

const road = new Road(carCanvas.width / 2, carCanvas.width * 0.9);

const N = 800;
const cars = generateCars(N);
let bestCar = cars[0];
if (localStorage.getItem("bestBrain")) {
  for (let i = 0; i < cars.length; i++) {
    cars[i].brain = JSON.parse(localStorage.getItem("bestBrain"));
    if (i != 0) {
      NeuralNetwork.mutate(cars[i].brain, 0.15);
    }
  }
}

const traffic = [
  new Car(road.getLaneCenter(1), -100, 30, 50, "DUMMY", 2, getRandomColor()),
  new Car(road.getLaneCenter(0), -300, 30, 50, "DUMMY", 2, getRandomColor()),
  new Car(road.getLaneCenter(2), -300, 30, 50, "DUMMY", 2, getRandomColor()),
  new Car(road.getLaneCenter(0), -500, 30, 50, "DUMMY", 2, getRandomColor()),
  new Car(road.getLaneCenter(1), -500, 30, 50, "DUMMY", 2, getRandomColor()),
  new Car(road.getLaneCenter(1), -700, 30, 50, "DUMMY", 2, getRandomColor()),
  new Car(road.getLaneCenter(2), -820, 30, 50, "DUMMY", 2, getRandomColor()),
  // new Car(road.getLaneCenter(1), -920, 30, 50, "DUMMY", 2, getRandomColor()),
  // new Car(road.getLaneCenter(2), -1020, 30, 50, "DUMMY", 2, getRandomColor()),
  // new Car(road.getLaneCenter(0), -1320, 30, 50, "DUMMY", 2, getRandomColor()),
];

animate();

function save() {
  localStorage.setItem("bestBrain", JSON.stringify(bestCar.brain));
}

function discard() {
  localStorage.removeItem("bestBrain");
}

function bigbrainmoment() {
  localStorage.setItem("bestBrain", JSON.stringify(trainedinfoforbackup));
}
function generateCars(N) {
  const cars = [];
  for (let i = 1; i <= N; i++) {
    cars.push(new Car(road.getLaneCenter(1), 100, 30, 50, "AI"));
  }
  return cars;
}

function animate(time) {
  for (let i = 0; i < traffic.length; i++) {
    traffic[i].update(road.borders, []);
  }
  for (let i = 0; i < cars.length; i++) {
    cars[i].update(road.borders, traffic);
  }
  bestCar = cars.find((c) => c.y == Math.min(...cars.map((c) => c.y)));

  carCanvas.height = window.innerHeight;
  networkCanvas.height = window.innerHeight;

  carCtx.save();
  carCtx.translate(0, -bestCar.y + carCanvas.height * 0.7);

  road.draw(carCtx);
  for (let i = 0; i < traffic.length; i++) {
    traffic[i].draw(carCtx);
  }
  carCtx.globalAlpha = 0.2;
  for (let i = 0; i < cars.length; i++) {
    cars[i].draw(carCtx);
  }
  carCtx.globalAlpha = 1;
  bestCar.draw(carCtx, true);

  carCtx.restore();

  networkCtx.lineDashOffset = -time / 50;
  Visualizer.drawNetwork(networkCtx, bestCar.brain);
  requestAnimationFrame(animate);
}
