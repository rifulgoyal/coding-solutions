class Solution:
    def vowelOrConsonant(self, ch: str) -> str:
        if ch.lower() in "aeiou":
            return "Vowel"
        return "Consonant"
