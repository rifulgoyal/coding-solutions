<div align="center">

# Temperature Converter

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/temperature-converter) 

</div>

## 📝 Problem statement

Given a temperature `temp` and a scale `scale`, convert the temperature to the other scale.

If `scale` is `"C"`, then `temp` is in Celsius and you return the equivalent Fahrenheit value using `F = temp * 9 / 5 + 32`.

If `scale` is `"F"`, then `temp` is in Fahrenheit and you return the equivalent Celsius value using `C = (temp - 32) * 5 / 9`.

Round the result to 2 decimal places.

### **Example 1:**

**Input:** temp = 100, scale = "C"

**Output:** 212.00

### **Example 2:**

**Input:** temp = 32, scale = "F"

**Output:** 0.00

### **Constraints:**

- `temp` is a real number within a reasonable range.
- `scale` is either `"C"` or `"F"`.

## 💻 Accepted solution

**python**

```python
class Solution:
    def convert(self, temp: float, scale: str) -> float:
        if scale == "C":
            result = temp * 9 / 5 + 32
            return round(result, 2)
        else:
            result = (temp - 32) * 5 / 9
            return round(result, 2)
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
| **Platform problem ID** | temperature-converter |
| **Canonical problem ID** | temperature-converter |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Variables, I/O and Operators |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/temperature-converter |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 50/50 |
| **Failed tests** | 0 |
| **Runtime** | 1.12 ms |
| **Memory** | 12.84 MB |
| **Last synced** | 2026-12-20 |

</details>

---
*Automatically synced by Code-push.*
