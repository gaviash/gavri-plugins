"""V6 word number -> word number in the V7 voice. Words 50-56 ('A tiny dose, to keep him going') became 'A tiny dose feels like power' (74-79); words 50-73 of the new voice are the explanation."""
def m(i): return i if i < 50 else ({50: 74, 51: 75, 52: 76, 53: 77, 54: 78, 55: 79, 56: 79}[i] if i < 57 else i + 23)
assert m(49) == 49 and m(57) == 80 and m(158) == 181
