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
