<div align="center">

# Length of Last Word

[![LeetCode](https://img.shields.io/badge/LeetCode-Original%20problem-111827?style=for-the-badge&logo=leetcode&logoColor=white)](https://leetcode.com/problems/length-of-last-word/description/) [![AlgoMaster](https://img.shields.io/badge/AlgoMaster-Course%20problem-2563eb?style=for-the-badge)](https://algomaster.io/learn/dsa/length-of-last-word)

</div>

## 📝 Problem statement

Given a string `s` consisting of words and spaces, return the length of the last word in the string.

A word is a maximal substring consisting of non-space characters only.

### Example 1

**Input:** `s = "Hello World"`

**Output:** `5`

**Explanation:** The last word is "World" with length 5.

### Example 2

**Input:** `s = "   fly me   to   the moon  "`

**Output:** `4`

**Explanation:** The last word is "moon" with length 4.

### Example 3

**Input:** `s = "luffy is still joyboy"`

**Output:** `6`

**Explanation:** The last word is "joyboy" with length 6.

## ⚙️ Constraints

- `1 <= s.length <= 10^4`
- `s` consists of only English letters and spaces `' '`.
- There will be at least one word in `s`.

## 💻 Accepted solution

**Python**

```python
class Solution:
    def lengthOfLastWord(self, s: str) -> int:
        count = 0
        s = s.strip()
        for i in range(1,len(s)+1):
            if s[-i] == " ":
                break
            count  += 1
        return count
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
| **Platform problem ID** | `length-of-last-word` |
| **Canonical problem ID** | `length-of-last-word` |
| **Difficulty** | Easy |
| **Main topic** | Arrays and Strings Basics |
| **Subtopic** | Traversal and Counting |
| **Phase** | Phase 1: Array and String Patterns |
| **Classification status** | Mapped |
| **Classification source** | curriculum-json |
| **Original problem** | LeetCode #58 |
| **Language** | Python |
| **Verdict** | Accepted |

</details>

---
[Original problem](https://leetcode.com/problems/length-of-last-word/description/) · [AlgoMaster page](https://algomaster.io/learn/dsa/length-of-last-word)
