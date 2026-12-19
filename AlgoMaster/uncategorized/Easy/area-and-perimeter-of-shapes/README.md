<div align="center">

# Area and Perimeter of Shapes

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/area-and-perimeter-of-shapes) 

</div>

## 📝 Problem statement

Area and Perimeter of ShapeseasyUpdated June 23, 2026Area and Perimeter of ShapesSolvedeasyWrite a function areaAndPerimeter(shape, dims) that returns the area and the perimeter of a 2D shape as a two-element array [area, perimeter], with each value rounded to two decimal places.The shape argument is a string naming one of four supported shapes, and dims is an array of the numbers that describe it:"rectangle" with dims = [length, width]. Area is length * width, and perimeter is 2 * (length + width)."square" with dims = [side]. Area is side * side, and perimeter is 4 * side."circle" with dims = [radius]. Area is PI * radius * radius, and the perimeter is the circumference 2 * PI * radius. Use PI = 3.14159."triangle" with dims = [a, b, c]. Perimeter is a + b + c, and area comes from Heron's formula: let s = (a + b + c) / 2, then area is sqrt(s * (s - a) * (s - b) * (s - c)).Example 1:Input: shape = "rectangle", dims = [4,3]Output: [12,14]Example 2:Input: shape = "triangle", dims = [3,4,5]Output: [6,12]Constraints:shape is one of "rectangle", "square", "circle", "triangle".Every number in dims is positive.For a triangle, the three sides form a valid triangle.Use PI = 3.14159 and round each returned value to two decimal places.Try it YourselfSolution 1Accepted43/43 passed2.5ms13.0 MBHintsArea and Perimeter of ShapesSolvedeasyWrite a function areaAndPerimeter(shape, dims) that returns the area and the perimeter of a 2D shape as a two-element array [area, perimeter], with each value rounded to two decimal places.The shape argument is a string naming one of four supported shapes, and dims is an array of the numbers that describe it:"rectangle" with dims = [length, width]. Area is length * width, and perimeter is 2 * (length + width)."square" with dims = [side]. Area is side * side, and perimeter is 4 * side."circle" with dims = [radius]. Area is PI * radius * radius, and the perimeter is the circumference 2 * PI * radius. Use PI = 3.14159."triangle" with dims = [a, b, c]. Perimeter is a + b + c, and area comes from Heron's formula: let s = (a + b + c) / 2, then area is sqrt(s * (s - a) * (s - b) * (s - c)).Example 1:Input: shape = "rectangle", dims = [4,3]Output: [12,14]Example 2:Input: shape = "triangle", dims = [3,4,5]Output: [6,12]Constraints:shape is one of "rectangle", "square", "circle", "triangle".Every number in dims is positive.For a triangle, the three sides form a valid triangle.Use PI = 3.14159 and round each returned value to two decimal places.

## 💻 Accepted solution

**python**

```python
class Solution:
    def area_and_perimeter(self, shape: str, dims: list[float]) -> list[float]:
        match shape:
            case "rectangle":
                return [dims[0] * dims[1], 2 * (dims[0] + dims[1])]
            case "square":
                return [dims[0] * dims[0], 4 * dims[0]]
            case "circle":
                PI = 3.14159
                area = PI * dims[0] * dims[0]
                cir = 2 * PI * dims[0]
            
                return [round(area,2), round(cir,2)]
            case "triangle":
                a, b, c = dims[0], dims[1], dims[2]
                s = (a + b + c) / 2
                area = sqrt(s * (s - a) * (s - b) * (s - c))
                return [round(area,2), a + b + c ]
                
from math import sqrt
```

## 📂 Solution files

<!-- SOLUTION-FILES:START -->
- [`solution.py`](./solution.py)
<!-- SOLUTION-FILES:END -->

<details>
<summary>📋 Problem and submission metadata</summary>

| Field | Value |
|---|---|
| **Platform** | AlgoMaster |
| **Platform problem ID** | area-and-perimeter-of-shapes |
| **Canonical problem ID** | area-and-perimeter-of-shapes |
| **Difficulty** | Easy |
| **Phase** | PHASE 8: INTERVIEW READINESS |
| **Category** | June 23, 2026 |
| **Curriculum pattern** | June 23, 2026 |
| **Classification status** | Needs review |
| **Classification source** | unclassified |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/area-and-perimeter-of-shapes |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 43/43 |
| **Failed tests** | 0 |
| **Runtime** | 2.5 ms |
| **Memory** | 13 MB |
| **Last synced** | 2026-12-19 |

</details>

---
*Automatically synced by Push-code-Solutions.*
