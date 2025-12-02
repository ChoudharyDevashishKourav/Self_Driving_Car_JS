const carCanvas = document.getElementById("carCanvas");
carCanvas.width = 200;
const networkCanvas = document.getElementById("networkCanvas");
networkCanvas.width = 300;
const trainedinfoforbackup = {"levels":[{"inputs":[0.4686323156501714,0.01816054438255077,0,0,0],"outputs":[0,1,0,1,1,0],"biases":[0.06059560475500672,-0.2056452474455741,0.22742096986685867,-0.04501475243282162,-0.24074688164454944,0.21050041957961593],"weights":[[0.11763839104469151,-0.11023436652797454,0.1533859606904197,0.14655464470551383,0.13885657400916376,0.07651653274050271],[0.29945967576172045,-0.19458125340317523,-0.30745157113107874,-0.17886566935841014,-0.23774356251715725,0.07125316238384174],[0.004270639787281039,0.13901479875744835,0.07967353607228306,0.010657318197822563,-0.22995899965989092,-0.23134762753295568],[-0.23047093229420668,-0.021927511179716634,0.140791136569342,0.43186706013145243,0.03046218543979943,0.045088954941476606],[-0.13090046267532437,0.057798732468320554,-0.0524397026078835,-0.4519484666483295,0.10215377095806225,-0.2766326028173225]]},{"inputs":[0,1,0,1,1,0],"outputs":[1,1,0,0],"biases":[-0.23546930595858834,0.1514562079959824,-0.14881441284986996,0.3151988291346898],"weights":[[0.14465693085881082,-0.30005762552175363,0.2593585558885769,-0.21725870258334123],[0.06615415922011417,-0.01955173137379835,0.09670280657147065,-0.04108203365727338],[0.14307312051239485,0.14477115593300408,0.0808704878941712,-0.2330395272046019],[-0.33550186931405745,0.03912612637026473,-0.28723883722178434,-0.001292177553752008],[0.10035808638591151,0.23680707543014398,0.041209451071123254,0.011248959448449917],[-0.1521672231504726,0.3036013736612463,0.08534208643667267,-0.07724815755760316]]}]};
const carCtx = carCanvas.getContext("2d");
const networkCtx = networkCanvas.getContext("2d");

const road = new Road(carCanvas.width / 2, carCanvas.width * 0.9);

const N = 100;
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
