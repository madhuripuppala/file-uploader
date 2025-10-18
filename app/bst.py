from typing import Optional


class Node:
    def __init__(self, key: str, value: dict):
        self.key = key
        self.value = value
        self.left: Optional[Node] = None
        self.right: Optional[Node] = None


class BST:
    def __init__(self):
        self.root: Optional[Node] = None

    def insert(self, key: str, value: dict):
        if not self.root:
            self.root = Node(key, value)
            return
        cur = self.root
        while True:
            if key < cur.key:
                if cur.left:
                    cur = cur.left
                else:
                    cur.left = Node(key, value)
                    return
            elif key > cur.key:
                if cur.right:
                    cur = cur.right
                else:
                    cur.right = Node(key, value)
                    return
            else:
                # replace existing
                cur.value = value
                return

    def search(self, key: str) -> Optional[Node]:
        cur = self.root
        while cur:
            if key == cur.key:
                return cur
            elif key < cur.key:
                cur = cur.left
            else:
                cur = cur.right
        return None
