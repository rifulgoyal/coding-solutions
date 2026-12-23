<div align="center">

# Vowel or Consonant

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/vowel-or-consonant) 

</div>

## 📝 Problem statement

Given a single alphabet letter `ch`, determine whether it is a vowel or a consonant.

Return `"Vowel"` if the letter is one of `a`, `e`, `i`, `o`, or `u` (in either case), and `"Consonant"` otherwise.

### **Example 1:**

**Input:** ch = "a"

**Output:** "Vowel"

### **Example 2:**

**Input:** ch = "Q"

**Output:** "Consonant"

### **Constraints:**

- `ch` is a single English alphabet letter, either uppercase or lowercase.

## 💻 Accepted solution

**python**

```python
class Solution:
    def vowelOrConsonant(self, ch: str) -> str:
        match ch.lower() :
            case "a":
                return "Vowel"
            case "e":
                return "Vowel"
            case "i":
                return "Vowel"
            case "o":
                return "Vowel"
            case "u":
                return "Vowel"
            case _ :
                return "Consonant"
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
| **Platform problem ID** | vowel-or-consonant |
| **Canonical problem ID** | vowel-or-consonant |
| **Difficulty** | Easy |
| **Main topic** | Beginner On-Ramp |
| **Subtopic** | Conditionals |
| **Phase** | Phase 0.5: Programming Basics |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/vowel-or-consonant |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 6/6 |
| **Failed tests** | 0 |
| **Runtime** | 0.28 ms |
| **Memory** | 12.72 MB |
| **Last synced** | 2026-12-23 |

</details>

---
*Automatically synced by Code-push.*
