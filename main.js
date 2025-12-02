const carCanvas=document.getElementById("carCanvas");
carCanvas.width=200;
const networkCanvas=document.getElementById("networkCanvas");
networkCanvas.width=300;
const trainedinfoforbackup = {
  levels: [
    {
      inputs: [0, 0, 0, 0.05240931274835858, 0.4871676155245571],
      outputs: [0, 1, 0, 0, 1, 0],
      biases: [
        0.03386946976881188, -0.2253725918375191, 0.37634079416494526,
        -0.13219658618022553, -0.4155379874527807, 0.33562103421489087,
      ],
      weights: [
        [
          0.3989898950371991, -0.3165575383692751, 0.09954218112924149,
          0.04588949650334883, 0.04693873026300349, 0.3119972725306781,
        ],
        [
          0.4221503954134308, -0.1814245365285162, -0.36384066904664747,
          -0.3878360139729748, -0.03265949118398738, -0.06750423187336077,
        ],
        [
          0.44272495514760846, 0.1823810475127354, 0.22231132576940657,
          0.20816127004114343, -0.33971079555143335, -0.10879442367240445,
        ],
        [
          -0.526165900225959, -0.35306658455649964, 0.2761988813746261,
          0.36525234764946085, 0.004625535313077082, -0.4512794144368645,
        ],
        [
          -0.1936190170428906, -0.3683514425355437, -0.38893202205429905,
          -0.5605589657184212, 0.11937739472604764, -0.3465367845954843,
        ],
      ],
    },
    {
      inputs: [0, 1, 0, 0, 1, 0],
      outputs: [1, 0, 0, 0],
      biases: [
        -0.4018589176249277, 0.06038523645679476, -0.12361088809355636,
        0.5784495152125527,
      ],
      weights: [
        [
          0.10801300087817248, -0.17921250229003766, 0.13768256403724355,
          -0.32585602203786046,
        ],
        [
          0.023502727948079997, -0.117195179534691, 0.013959909157015692,
          -0.32665657413673305,
        ],
        [
          -0.034559722813102794, 0.16913932671358647, -0.03626849997291265,
          -0.3194206996323242,
        ],
        [
          -0.22089082830472007, 0.10001173160766731, -0.21572147457604013,
          0.06573199012452285,
        ],
        [
          0.38353791127335757, 0.09416070503396509, -0.16175149198441624,
          0.3619028009699302,
        ],
        [
          -0.5579093790903089, 0.20608416257043355, -0.12063132882053404,
          -0.036920788435061004,
        ],
      ],
    },
  ],
};
const carCtx = carCanvas.getContext("2d");
const networkCtx = networkCanvas.getContext("2d");

const road=new Road(carCanvas.width/2,carCanvas.width*0.9);

const N=100;
const cars=generateCars(N);
let bestCar=cars[0];
if(localStorage.getItem("bestBrain")){
    for(let i=0;i<cars.length;i++){
        cars[i].brain=JSON.parse(
            localStorage.getItem("bestBrain"));
        if(i!=0){
            NeuralNetwork.mutate(cars[i].brain,0.1);
        }
    }
}

const traffic=[
    new Car(road.getLaneCenter(1),-100,30,50,"DUMMY",2,getRandomColor()),
    new Car(road.getLaneCenter(0),-300,30,50,"DUMMY",2,getRandomColor()),
    new Car(road.getLaneCenter(2),-300,30,50,"DUMMY",2,getRandomColor()),
    new Car(road.getLaneCenter(0),-500,30,50,"DUMMY",2,getRandomColor()),
    new Car(road.getLaneCenter(1),-500,30,50,"DUMMY",2,getRandomColor()),
    new Car(road.getLaneCenter(1),-700,30,50,"DUMMY",2,getRandomColor()),
    new Car(road.getLaneCenter(2),-700,30,50,"DUMMY",2,getRandomColor()),
];

animate();

function save(){
    localStorage.setItem("bestBrain",
        JSON.stringify(bestCar.brain));
}

function discard(){
    localStorage.removeItem("bestBrain");
}

function generateCars(N){
    const cars=[];
    for(let i=1;i<=N;i++){
        cars.push(new Car(road.getLaneCenter(1),100,30,50,"AI"));
    }
    return cars;
}

function animate(time){
    for(let i=0;i<traffic.length;i++){
        traffic[i].update(road.borders,[]);
    }
    for(let i=0;i<cars.length;i++){
        cars[i].update(road.borders,traffic);
    }
    bestCar=cars.find(
        c=>c.y==Math.min(
            ...cars.map(c=>c.y)
        ));

    carCanvas.height=window.innerHeight;
    networkCanvas.height=window.innerHeight;

    carCtx.save();
    carCtx.translate(0,-bestCar.y+carCanvas.height*0.7);

    road.draw(carCtx);
    for(let i=0;i<traffic.length;i++){
        traffic[i].draw(carCtx);
    }
    carCtx.globalAlpha=0.2;
    for(let i=0;i<cars.length;i++){
        cars[i].draw(carCtx);
    }
    carCtx.globalAlpha=1;
    bestCar.draw(carCtx,true);

    carCtx.restore();

    networkCtx.lineDashOffset=-time/50;
    Visualizer.drawNetwork(networkCtx,bestCar.brain);
    requestAnimationFrame(animate);
}