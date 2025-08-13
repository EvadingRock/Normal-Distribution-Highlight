"use client";
import { useState } from "react";
import "./styles.css";

// row and col grid initialization
const rowCount = 59;
const colCount = 96;

// normal curve box
const normalBoxLen = 21; // normalBoxLen must be odd
const spreadVal = 23;
const normalMid = (normalBoxLen - 1) / 2;
const normalGrid = [];

for (let y = 0; y < normalBoxLen; y++) {
  normalGrid[y] = [];
  for (let x = 0; x < normalBoxLen; x++) {
    normalGrid[y][x] = Math.round(
      255 *
        Math.E ** (-((normalMid - x) ** 2 + (y - normalMid) ** 2) / spreadVal)
    );
  }
}

// gradient creation
function hexNumber(num) {
  let newHex = Math.round(num).toString(16);
  return newHex.length < 2 ? "0" + newHex : newHex;
}

const gradientStart = "000000";
const gradientEnd = "006eff";
const currentGradient = [
  parseInt(gradientStart.slice(0, 2), 16),
  parseInt(gradientStart.slice(2, 4), 16),
  parseInt(gradientStart.slice(4, 6), 16),
];
const gradientSteps = [
  (parseInt(gradientEnd.slice(0, 2), 16) - currentGradient[0]) / 255,
  (parseInt(gradientEnd.slice(2, 4), 16) - currentGradient[1]) / 255,
  (parseInt(gradientEnd.slice(4, 6), 16) - currentGradient[2]) / 255,
];
const gradientList = [];
for (let i = 0; i < 255; i++) {
  gradientList[i] = `#${hexNumber(currentGradient[0])}${hexNumber(
    currentGradient[1]
  )}${hexNumber(currentGradient[2])}`;
  currentGradient[0] += gradientSteps[0];
  currentGradient[1] += gradientSteps[1];
  currentGradient[2] += gradientSteps[2];
}
gradientList[255] = gradientEnd;

// tile component
function Tile({ pos, color, setLocation }) {
  return (
    <div
      className="tile"
      onMouseOver={() => setLocation(pos)}
      style={{ backgroundColor: gradientList[color] }}
    ></div>
  );
}

// grid row component
function Row({ yPos, setLocation, rowData }) {
  const rowTiles = [];
  for (let i = 0; i < colCount; i++) {
    rowTiles[i] = (
      <Tile
        key={i}
        pos={[yPos, i]}
        color={rowData[i]}
        setLocation={setLocation}
      />
    );
  }
  return <div className="row">{rowTiles}</div>;
}

// grid component
function Grid() {
  const [gridColors, setGridColors] = useState(
    Array.from({ length: rowCount }, () => new Array(colCount).fill(0))
  );

  // sets up the array.
  const gridRows = Array.from([...Array(rowCount).keys()], (i) => (
    <Row key={i} yPos={i} setLocation={addNormalBox} rowData={gridColors[i]} />
  ));

  // adding the normal curve around the mouse pos
  function addNormalBox(pos) {
    const nextGrid = Array.from({ length: rowCount }, () =>
      new Array(colCount).fill(0)
    );
    let yPos = pos[0],
      xPos = pos[1];
    let bottomYBound = yPos - normalMid >= 0 ? yPos - normalMid : 0;
    let leftXBound = xPos - normalMid >= 0 ? xPos - normalMid : 0;

    let yStartingVal = bottomYBound - (yPos - normalMid);
    let xStartingVal = leftXBound - (xPos - normalMid);
    const accessPos = [yStartingVal, xStartingVal];

    let topYBound =
      yPos + normalMid < rowCount ? yPos + normalMid + 1 : rowCount;
    let rightXbound =
      xPos + normalMid < colCount ? xPos + normalMid + 1 : colCount;

    for (let y = bottomYBound; y < topYBound; y++) {
      for (let x = leftXBound; x < rightXbound; x++) {
        nextGrid[y][x] = normalGrid[accessPos[0]][accessPos[1]];
        accessPos[1]++;
      }
      accessPos[0]++;
      accessPos[1] = xStartingVal;
    }

    setGridColors(nextGrid);
  }

  return <div className="grid">{gridRows}</div>;
}

// export
export default Grid;
