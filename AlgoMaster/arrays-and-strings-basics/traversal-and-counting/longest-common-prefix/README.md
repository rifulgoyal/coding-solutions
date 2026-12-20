<div align="center">

# Longest Common Prefix

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/longest-common-prefix) [![LeetCode](https://img.shields.io/badge/LeetCode-Original%20problem-111827?style=for-the-badge&logo=leetcode&logoColor=white)](https://leetcode.com/problems/longest-common-prefix/description/)

</div>

## 📝 Problem statement

Write a function to find the longest common prefix string amongst an array of strings.

If there is no common prefix, return an empty string `""`.

### **Example 1:**

Inputstrs=["flower","flow","flight"]

flower

0

flow

1

flight

2

Output"fl"

f

l

### **Example 2:**

Inputstrs=["dog","racecar","car"]

dog

0

racecar

1

car

2

Output""

### **Constraints:**

- `1 <= strs.length <= 200`
- `0 <= strs[i].length <= 200`
- `strs[i]` consists of only lowercase English letters if it is non-empty.

## 💻 Accepted solution

**python**

```python
class Solution:
    def longestCommonPrefix(self, strs: list[str]) -> str:
        if not strs:
            return ""

        for i in range(len(strs[0])):
            ch = strs[0][i]
            for s in strs[1:]:
                if i >= len(s) or s[i] != ch:
                    return strs[0][:i]

        return strs[0]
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
| **Platform problem ID** | longest-common-prefix |
| **Canonical problem ID** | longest-common-prefix |
| **Difficulty** | Easy |
| **Main topic** | Arrays and Strings Basics |
| **Subtopic** | Traversal and Counting |
| **Phase** | Phase 1: Array and String Patterns |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **Frequency** | 5 |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/longest-common-prefix |
| **Original problem** | https://leetcode.com/problems/longest-common-prefix/description/ |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 100/100 |
| **Failed tests** | 0 |
| **Runtime** | 43.13 ms |
| **Memory** | 14.11 MB |
| **Last synced** | 2026-12-20 |

</details>

---
*Automatically synced by Code-push.*
