<div align="center">

# Find the Index of the First Occurrence in a String

![Difficulty](https://img.shields.io/badge/Difficulty-Easy-2ea44f?style=flat-square) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Problem%20page-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/find-the-index-of-the-first-occurrence-in-a-string) [![LeetCode](https://img.shields.io/badge/LeetCode-Original%20problem-111827?style=for-the-badge&logo=leetcode&logoColor=white)](https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/description/)

</div>

## 📝 Problem statement

For the brute force, you only need to check starting positions from 0 to haystack.length - needle.length. Why would starting any later be pointless?

## 💻 Accepted solution

**python**

```python
class Solution:
    def strStr(self, haystack: str, needle: str) -> int:
        
        found = False
        if len(needle) > len(haystack):
            return -1
        
        
        for s in range(len(haystack)-len(needle)+1):
            if haystack[s:(s+len(needle))] == needle:
                found = True
                result = s
                break
        if found:
            return result
        else:
            return -1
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
| **Platform problem ID** | find-the-index-of-the-first-occurrence-in-a-string |
| **Canonical problem ID** | find-the-index-of-the-first-occurrence-in-a-string |
| **Difficulty** | Easy |
| **Main topic** | Arrays and Strings Basics |
| **Subtopic** | Traversal and Counting |
| **Phase** | Phase 1: Array and String Patterns |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **Frequency** | 4 |
| **AlgoMaster page** | https://algomaster.io/learn/dsa/find-the-index-of-the-first-occurrence-in-a-string |
| **Original problem** | https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/description/ |
| **Language** | python |
| **Verdict** | Accepted |
| **Tests passed** | 10/10 |
| **Failed tests** | 0 |
| **Runtime** | 0.32 ms |
| **Memory** | 12.75 MB |
| **Last synced** | 2026-12-25 |

</details>

---
*Automatically synced by Code-push.*
