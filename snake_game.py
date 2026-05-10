import pygame
import random
import sys

pygame.init()

# Setup display
WIDTH, HEIGHT = 600, 700
SCREEN_WIDTH, SCREEN_HEIGHT = 600, 700
window = pygame.display.set_mode((SCREEN_WIDTH, SCREEN_HEIGHT))
pygame.display.set_caption("Modern Snake Game")
clock = pygame.time.Clock()

# Colors
BG_COLOR = (15, 23, 42) # Slate 900
GRID_COLOR = (30, 41, 59) # Slate 800
SNAKE_HEAD_COLOR = (6, 182, 212) # Cyan
SNAKE_BODY_COLOR = (139, 92, 246) # Purple
FOOD_COLORS = [(239, 68, 68), (245, 158, 11), (16, 185, 129), (236, 72, 153)]

# Game variables
CELL_SIZE = 25
BOARD_SIZE = 20
BOARD_WIDTH = CELL_SIZE * BOARD_SIZE
BOARD_HEIGHT = CELL_SIZE * BOARD_SIZE
OFFSET_X = (SCREEN_WIDTH - BOARD_WIDTH) // 2
OFFSET_Y = 150 # Header space

font_large = pygame.font.SysFont("segoeuisemibold", 48)
font_medium = pygame.font.SysFont("segoeuisemibold", 32)
font_small = pygame.font.SysFont("segoeuisemibold", 18)

class SnakeGame:
    def __init__(self):
        self.reset()
        self.high_score = 0
        
    def reset(self):
        self.snake = [(10, 10), (10, 11), (10, 12)]
        self.direction = (0, -1)
        self.next_direction = (0, -1)
        self.score = 0
        self.food = self.spawn_food()
        self.food_color = random.choice(FOOD_COLORS)
        self.game_over = False
        self.started = False

    def spawn_food(self):
        while True:
            pos = (random.randint(0, BOARD_SIZE-1), random.randint(0, BOARD_SIZE-1))
            if pos not in self.snake:
                return pos

    def handle_input(self, event):
        if event.type == pygame.KEYDOWN:
            if not self.started:
                self.started = True
            if self.game_over:
                if event.key == pygame.K_SPACE or event.key == pygame.K_RETURN:
                    self.reset()
                return

            if event.key in (pygame.K_UP, pygame.K_w) and self.direction != (0, 1):
                self.next_direction = (0, -1)
            elif event.key in (pygame.K_DOWN, pygame.K_s) and self.direction != (0, -1):
                self.next_direction = (0, 1)
            elif event.key in (pygame.K_LEFT, pygame.K_a) and self.direction != (1, 0):
                self.next_direction = (-1, 0)
            elif event.key in (pygame.K_RIGHT, pygame.K_d) and self.direction != (-1, 0):
                self.next_direction = (1, 0)

    def update(self):
        if self.game_over or not self.started:
            return

        self.direction = self.next_direction
        head_x, head_y = self.snake[0]
        new_head = (head_x + self.direction[0], head_y + self.direction[1])

        # Wall collision
        if new_head[0] < 0 or new_head[0] >= BOARD_SIZE or new_head[1] < 0 or new_head[1] >= BOARD_SIZE:
            self.game_over = True
            return

        # Self collision
        if new_head in self.snake:
            self.game_over = True
            return

        self.snake.insert(0, new_head)

        if new_head == self.food:
            self.score += 10
            if self.score > self.high_score:
                self.high_score = self.score
            self.food = self.spawn_food()
            self.food_color = random.choice(FOOD_COLORS)
        else:
            self.snake.pop()

    def draw(self, surface):
        surface.fill(BG_COLOR)

        # Draw Header
        score_text = font_small.render("ĐIỂM SỐ", True, (148, 163, 184))
        score_val = font_medium.render(str(self.score), True, (255, 255, 255))
        hi_text = font_small.render("KỶ LỤC", True, (148, 163, 184))
        hi_val = font_medium.render(str(self.high_score), True, (255, 255, 255))
        
        surface.blit(score_text, (OFFSET_X + 20, 30))
        surface.blit(score_val, (OFFSET_X + 20, 60))
        surface.blit(hi_text, (SCREEN_WIDTH - OFFSET_X - hi_text.get_width() - 20, 30))
        surface.blit(hi_val, (SCREEN_WIDTH - OFFSET_X - hi_val.get_width() - 20, 60))

        # Draw Board Border
        border_rect = pygame.Rect(OFFSET_X - 2, OFFSET_Y - 2, BOARD_WIDTH + 4, BOARD_HEIGHT + 4)
        pygame.draw.rect(surface, (255, 255, 255, 50), border_rect, 2, border_radius=8)

        # Draw Board Background
        board_rect = pygame.Rect(OFFSET_X, OFFSET_Y, BOARD_WIDTH, BOARD_HEIGHT)
        pygame.draw.rect(surface, (2, 6, 23), board_rect, border_radius=6)

        # Draw Grid
        for x in range(BOARD_SIZE):
            for y in range(BOARD_SIZE):
                rect = pygame.Rect(OFFSET_X + x * CELL_SIZE, OFFSET_Y + y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
                pygame.draw.rect(surface, GRID_COLOR, rect, 1)

        # Draw Food
        fx, fy = self.food
        food_rect = pygame.Rect(OFFSET_X + fx * CELL_SIZE + 2, OFFSET_Y + fy * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4)
        pygame.draw.rect(surface, self.food_color, food_rect, border_radius=10)

        # Draw Snake
        for i, (sx, sy) in enumerate(self.snake):
            color = SNAKE_HEAD_COLOR if i == 0 else SNAKE_BODY_COLOR
            rect = pygame.Rect(OFFSET_X + sx * CELL_SIZE + 1, OFFSET_Y + sy * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2)
            pygame.draw.rect(surface, color, rect, border_radius=4)
            
            # Eyes
            if i == 0:
                eye_radius = 2
                eye_color = (255, 255, 255)
                cx, cy = rect.center
                if self.direction == (1, 0): # Right
                    e1 = (cx + 4, cy - 4)
                    e2 = (cx + 4, cy + 4)
                elif self.direction == (-1, 0): # Left
                    e1 = (cx - 4, cy - 4)
                    e2 = (cx - 4, cy + 4)
                elif self.direction == (0, 1): # Down
                    e1 = (cx - 4, cy + 4)
                    e2 = (cx + 4, cy + 4)
                else: # Up
                    e1 = (cx - 4, cy - 4)
                    e2 = (cx + 4, cy - 4)
                pygame.draw.circle(surface, eye_color, e1, eye_radius)
                pygame.draw.circle(surface, eye_color, e2, eye_radius)

        # Overlays
        if not self.started:
            overlay = pygame.Surface((SCREEN_WIDTH, SCREEN_HEIGHT), pygame.SRCALPHA)
            overlay.fill((15, 23, 42, 200))
            surface.blit(overlay, (0,0))
            title = font_large.render("SNAKE", True, SNAKE_HEAD_COLOR)
            msg = font_small.render("Nhan phim mui ten de bat dau", True, (200, 200, 200))
            surface.blit(title, (SCREEN_WIDTH//2 - title.get_width()//2, SCREEN_HEIGHT//2 - 50))
            surface.blit(msg, (SCREEN_WIDTH//2 - msg.get_width()//2, SCREEN_HEIGHT//2 + 20))
        elif self.game_over:
            overlay = pygame.Surface((SCREEN_WIDTH, SCREEN_HEIGHT), pygame.SRCALPHA)
            overlay.fill((15, 23, 42, 200))
            surface.blit(overlay, (0,0))
            title = font_large.render("GAME OVER", True, (239, 68, 68))
            msg = font_small.render(f"Diem cua ban: {self.score} - Nhan SPACE de thu lai", True, (200, 200, 200))
            surface.blit(title, (SCREEN_WIDTH//2 - title.get_width()//2, SCREEN_HEIGHT//2 - 50))
            surface.blit(msg, (SCREEN_WIDTH//2 - msg.get_width()//2, SCREEN_HEIGHT//2 + 20))

def main():
    game = SnakeGame()
    UPDATE_EVENT = pygame.USEREVENT + 1
    pygame.time.set_timer(UPDATE_EVENT, 130)

    running = True
    while running:
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False
            elif event.type == UPDATE_EVENT:
                game.update()
            else:
                game.handle_input(event)

        game.draw(window)
        pygame.display.flip()
        clock.tick(60)

    pygame.quit()
    sys.exit()

if __name__ == "__main__":
    main()
