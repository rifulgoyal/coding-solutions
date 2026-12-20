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
