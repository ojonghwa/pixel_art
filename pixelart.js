// https://github.com/hmyo2853/pixel-art-maker

const container = document.querySelector(".container");
const sizeEl = document.querySelector(".size");
let size = sizeEl.value;
const color = document.querySelector(".color-picker");
const resetBtn = document.querySelector(".resetBtn");

let isDrawing = false;

container.addEventListener("mousedown", () => {
  isDrawing = true;
});

container.addEventListener("mouseup", () => {
  isDrawing = false;
});

// container를 넘어가면 drawing 취소하기
window.addEventListener("mousemove", (e) => {
  if (e.target.className == "pixel" || e.target.className == "container") {
    return;
  } else {
    isDrawing = false;
  }
});

// reset button click event
resetBtn.addEventListener("click", () => {
  container.innerHTML = "";
  divideContainer(size);
  var xhr = new XMLHttpRequest();
  xhr.open("GET", "/update?idx=-1&color=000000");  // rgb(255, 0, 0)
  xhr.send();
});

// reset container event
function resetContainer() {
  container.innerHTML = "";
}

// input size change event
sizeEl.addEventListener("change", (e) => {
  if (e.target.value < 1) {
    sizeEl.value = 1;
    alert("1 ~ 60까지 입력 가능합니다.");
    setPixelSize(1);
  } else if (e.target.value > 60) {
    sizeEl.value = 60;
    alert("1 ~ 60까지 입력 가능합니다.");
    setPixelSize(60);
  } else {
    size = e.target.value;
    setPixelSize(size);
  }
  function setPixelSize(x) {
    resetContainer();
    divideContainer(x);
  }
});


//********** div pixel 만들기 ****************************

function toHex(r, g, b) {  // 16진수 변환, ff00 -> ff0000 
  function componentToHex(component) {
    const hex = component.toString(16);
    return hex.length == 1 ? "0" + hex : hex; // 16진수 값이 한 자리수일 경우 앞에 0 추가
  }
  return componentToHex(r) + componentToHex(g) + componentToHex(b);
}


function rgbToHex(rgb) {            // rgb(255, 0, 0)
  var rgbStr = rgb.slice(4, -1);    // 255, 0, 0
  var rgbArray = rgbStr.split(",");   // ["255", "0", "0"]

  var r = parseInt(rgbArray[0]).toString(16);	// "255" -> ff
  var g = parseInt(rgbArray[1]).toString(16);   // "0" -> 0
  var b = parseInt(rgbArray[2]).toString(16);

  return toHex(r, g, b);  // ff0000
}


function pixelColor(idx, color) {    // rgb(255, 0, 0)
  var xhr = new XMLHttpRequest();
  xhr.open("GET", "/update?idx=" + idx + "&color=" + rgbToHex(color));  // ff0000
  xhr.send();
}


function divideContainer(s) {
  container.style.setProperty("--size", s);
  for (let i = 0; i < s * s; i++) {
    const div = document.createElement("div");

    div.setAttribute("id", i);  // <div id="0" class="pixel" style="background-color: rgb(255, 0, 0);"></div>

    div.classList.add("pixel");
    container.appendChild(div);
    div.addEventListener("mouseover", () => {
      if (isDrawing) {
        div.style.backgroundColor = color.value;
        pixelColor(i, div.style.backgroundColor);
      }
    });
    div.addEventListener("mousedown", () => {
      div.style.backgroundColor = color.value;
      pixelColor(i, div.style.backgroundColor);
    });
  }
}

divideContainer(size);


//********** colors palette *****************************
// 서버 환경 필요: 브라우저 보안 정책(CORS)으로 인해, 파일을 단순 더블 클릭하여 file:// 경로로 열면 fetch가 작동하지 않습니다.
// 해결 방법: VS Code의 Live Server 확장 프로그램을 사용하거나, Python/Node.js 등을 이용한 로컬 서버 환경에서 실행해야 합니다.
// 파일 경로: 현재 폴더에 있을 경우 ./colors.json으로 경로를 지정하는 것이 정확합니다.
// 최신 문법 (2026 기준): 브라우저가 지원한다면 fetch 대신 모듈 시스템에서 import data from "./colors.json" with { type: "json" }; 방식을 사용하는 것도 효율적입니다. 

async function getColorData() {
  const response = await fetch("./colors.json");  //fetch 함수는 HTTP 요청 기능을 제공하는 Web API
  const json = await response.json();
  return json.colors;
}

getColorData().then((items) => {
  const colors = document.querySelector(".colors");
  colors.innerHTML = items.map((items) => {
    return '<div class="color-chips" style="background-color:${items.color}" data-color="${items.color}"></div>';
  }).join("");

  colors.addEventListener("click", (e) => {
    const targetColor = e.target.dataset.color;
    color.value = targetColor;
  });
}).catch(console.log);
