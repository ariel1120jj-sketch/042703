let video;
let bodyPose;
let poses = [];
let connections;

function preload() {
  // 新版 ml5 使用 bodyPose
  bodyPose = ml5.bodyPose("PoseNet", { flipHorizontal: true });
}

function setup() {
  // 建立適合手機的畫布比例
  let canvasWidth = windowWidth < 640 ? windowWidth : 640;
  let canvasHeight = (canvasWidth * 4) / 3;
  let canvas = createCanvas(canvasWidth, canvasHeight);
  canvas.parent('canvas-container');

  // 設定前置鏡頭參數
  let constraints = {
    video: {
      facingMode: "user" 
    },
    audio: false
  };

  video = createCapture(constraints, function(stream) {
    console.log("攝影機已啟動");
  });
  
  video.size(width, height);
  video.hide();

  // 開始偵測姿勢
  bodyPose.detectStart(video, gotPoses);
  
  // 獲取骨架連接線定義
  connections = bodyPose.getSkeleton();
}

function gotPoses(results) {
  poses = results;
  if (poses.length > 0) {
    select('#status').html('模型運作中');
  }
}

function draw() {
  // 由於我們在畫布上直接繪製，且 preload 已設定 flipHorizontal，
  // 這裡我們需要手動將畫面水平翻轉回來，讓使用者像看鏡子一樣
  push();
  translate(width, 0);
  scale(-1, 1);
  
  // 畫出影片畫面
  image(video, 0, 0, width, height);

  // 畫出骨架連線
  if (poses.length > 0) {
    for (let i = 0; i < poses.length; i++) {
      let pose = poses[i];
      
      // 畫線
      for (let j = 0; j < connections.length; j++) {
        let pointAIndex = connections[j][0];
        let pointBIndex = connections[j][1];
        let pointA = pose.keypoints[pointAIndex];
        let pointB = pose.keypoints[pointBIndex];

        if (pointA.confidence > 0.1 && pointB.confidence > 0.1) {
          stroke(0, 255, 0);
          strokeWeight(2);
          line(pointA.x, pointA.y, pointB.x, pointB.y);
        }
      }

      // 畫關鍵點
      for (let j = 0; j < pose.keypoints.length; j++) {
        let keypoint = pose.keypoints[j];
        if (keypoint.confidence > 0.1) {
          fill(0, 255, 0);
          noStroke();
          circle(keypoint.x, keypoint.y, 10);
        }
      }
    }
  }
  pop();
}

function windowResized() {
  let canvasWidth = windowWidth < 640 ? windowWidth : 640;
  let canvasHeight = (canvasWidth * 4) / 3;
  resizeCanvas(canvasWidth, canvasHeight);
}