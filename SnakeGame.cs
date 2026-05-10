using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;
using System.Collections.Generic;

namespace ModernSnake
{
    static class Program
    {
        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new SnakeForm());
        }
    }

    public class SnakeForm : Form
    {
        private Timer gameTimer = new Timer();
        private List<Point> snake = new List<Point>();
        private Point food;
        private Point direction = new Point(0, -1);
        private Point nextDirection = new Point(0, -1);
        private int score = 0;
        private int highScore = 0;
        private bool isGameOver = false;
        private bool isStarted = false;
        private Random rand = new Random();
        
        private const int CellSize = 25;
        private const int BoardSize = 20;
        private const int HeaderHeight = 100;
        
        // Colors
        private Color bgColor = Color.FromArgb(15, 23, 42); // Slate 900
        private Color boardColor = Color.FromArgb(2, 6, 23); // Slate 950
        private Color gridColor = Color.FromArgb(30, 41, 59); // Slate 800
        private Color headColor = Color.FromArgb(6, 182, 212); // Cyan
        private Color bodyColor = Color.FromArgb(139, 92, 246); // Purple
        private Color[] foodColors = { Color.FromArgb(239, 68, 68), Color.FromArgb(245, 158, 11), Color.FromArgb(16, 185, 129), Color.FromArgb(236, 72, 153) };
        private Color currentFoodColor;

        public SnakeForm()
        {
            this.Text = "Modern Snake Game";
            this.ClientSize = new Size(BoardSize * CellSize + 40, BoardSize * CellSize + HeaderHeight + 40);
            this.BackColor = bgColor;
            this.DoubleBuffered = true;
            this.FormBorderStyle = FormBorderStyle.FixedDialog;
            this.MaximizeBox = false;
            this.StartPosition = FormStartPosition.CenterScreen;

            gameTimer.Interval = 130;
            gameTimer.Tick += GameTimer_Tick;

            this.KeyDown += SnakeForm_KeyDown;
            ResetGame();
        }

        private void ResetGame()
        {
            snake.Clear();
            snake.Add(new Point(10, 10));
            snake.Add(new Point(10, 11));
            snake.Add(new Point(10, 12));
            direction = new Point(0, -1);
            nextDirection = new Point(0, -1);
            score = 0;
            SpawnFood();
            isGameOver = false;
            isStarted = false;
            gameTimer.Stop();
            Invalidate();
        }

        private void SpawnFood()
        {
            while (true)
            {
                int x = rand.Next(0, BoardSize);
                int y = rand.Next(0, BoardSize);
                Point newFood = new Point(x, y);
                if (!snake.Contains(newFood))
                {
                    food = newFood;
                    currentFoodColor = foodColors[rand.Next(foodColors.Length)];
                    break;
                }
            }
        }

        private void SnakeForm_KeyDown(object sender, KeyEventArgs e)
        {
            if (!isStarted && !isGameOver)
            {
                isStarted = true;
                gameTimer.Start();
            }

            if (isGameOver && (e.KeyCode == Keys.Space || e.KeyCode == Keys.Enter))
            {
                ResetGame();
                return;
            }

            if ((e.KeyCode == Keys.Up || e.KeyCode == Keys.W) && direction.Y != 1)
                nextDirection = new Point(0, -1);
            else if ((e.KeyCode == Keys.Down || e.KeyCode == Keys.S) && direction.Y != -1)
                nextDirection = new Point(0, 1);
            else if ((e.KeyCode == Keys.Left || e.KeyCode == Keys.A) && direction.X != 1)
                nextDirection = new Point(-1, 0);
            else if ((e.KeyCode == Keys.Right || e.KeyCode == Keys.D) && direction.X != -1)
                nextDirection = new Point(1, 0);
        }

        private void GameTimer_Tick(object sender, EventArgs e)
        {
            if (isGameOver) return;

            direction = nextDirection;
            Point head = snake[0];
            Point newHead = new Point(head.X + direction.X, head.Y + direction.Y);

            // Wall collision
            if (newHead.X < 0 || newHead.X >= BoardSize || newHead.Y < 0 || newHead.Y >= BoardSize)
            {
                GameOver();
                return;
            }

            // Self collision
            if (snake.Contains(newHead))
            {
                GameOver();
                return;
            }

            snake.Insert(0, newHead);

            // Food collision
            if (newHead == food)
            {
                score += 10;
                if (score > highScore) highScore = score;
                SpawnFood();
            }
            else
            {
                snake.RemoveAt(snake.Count - 1);
            }

            Invalidate();
        }

        private void GameOver()
        {
            isGameOver = true;
            gameTimer.Stop();
            Invalidate();
        }

        protected override void OnPaint(PaintEventArgs e)
        {
            base.OnPaint(e);
            Graphics g = e.Graphics;
            g.SmoothingMode = SmoothingMode.AntiAlias;

            int boardOffsetX = 20;
            int boardOffsetY = HeaderHeight + 20;

            // Draw Header
            using (Font fSmall = new Font("Segoe UI", 10, FontStyle.Bold))
            using (Font fLarge = new Font("Segoe UI", 24, FontStyle.Bold))
            using (Brush bTextLabel = new SolidBrush(Color.FromArgb(148, 163, 184)))
            using (Brush bTextValue = new SolidBrush(Color.White))
            {
                g.DrawString("ĐIỂM SỐ", fSmall, bTextLabel, new PointF(20, 20));
                g.DrawString(score.ToString(), fLarge, bTextValue, new PointF(20, 40));

                string hiText = "KỶ LỤC";
                SizeF hiSize = g.MeasureString(hiText, fSmall);
                g.DrawString(hiText, fSmall, bTextLabel, new PointF(this.ClientSize.Width - 20 - hiSize.Width, 20));
                
                string hiValText = highScore.ToString();
                SizeF hiValSize = g.MeasureString(hiValText, fLarge);
                g.DrawString(hiValText, fLarge, bTextValue, new PointF(this.ClientSize.Width - 20 - hiValSize.Width, 40));
            }

            // Draw Board Background
            Rectangle boardRect = new Rectangle(boardOffsetX, boardOffsetY, BoardSize * CellSize, BoardSize * CellSize);
            using (Pen borderPen = new Pen(Color.FromArgb(255, 255, 255, 50), 2))
            {
                g.DrawRectangle(borderPen, boardRect.X - 2, boardRect.Y - 2, boardRect.Width + 4, boardRect.Height + 4);
            }
            using (Brush boardBrush = new SolidBrush(boardColor))
            {
                g.FillRectangle(boardBrush, boardRect);
            }

            // Draw Grid
            using (Pen gridPen = new Pen(gridColor, 1))
            {
                for (int i = 0; i < BoardSize; i++)
                {
                    for (int j = 0; j < BoardSize; j++)
                    {
                        g.DrawRectangle(gridPen, boardOffsetX + i * CellSize, boardOffsetY + j * CellSize, CellSize, CellSize);
                    }
                }
            }

            // Draw Food
            Rectangle foodRect = new Rectangle(boardOffsetX + food.X * CellSize + 2, boardOffsetY + food.Y * CellSize + 2, CellSize - 4, CellSize - 4);
            using (Brush foodBrush = new SolidBrush(currentFoodColor))
            {
                FillRoundedRectangle(g, foodBrush, foodRect, 5);
            }

            // Draw Snake
            for (int i = 0; i < snake.Count; i++)
            {
                Point p = snake[i];
                Color c = (i == 0) ? headColor : bodyColor;
                Rectangle rect = new Rectangle(boardOffsetX + p.X * CellSize + 1, boardOffsetY + p.Y * CellSize + 1, CellSize - 2, CellSize - 2);
                using (Brush b = new SolidBrush(c))
                {
                    FillRoundedRectangle(g, b, rect, 4);
                }

                // Eyes
                if (i == 0)
                {
                    using (Brush eyeBrush = new SolidBrush(Color.White))
                    {
                        int cx = rect.X + rect.Width / 2;
                        int cy = rect.Y + rect.Height / 2;
                        if (direction.X == 1) // Right
                        {
                            g.FillEllipse(eyeBrush, cx + 2, cy - 4, 4, 4);
                            g.FillEllipse(eyeBrush, cx + 2, cy + 2, 4, 4);
                        }
                        else if (direction.X == -1) // Left
                        {
                            g.FillEllipse(eyeBrush, cx - 6, cy - 4, 4, 4);
                            g.FillEllipse(eyeBrush, cx - 6, cy + 2, 4, 4);
                        }
                        else if (direction.Y == 1) // Down
                        {
                            g.FillEllipse(eyeBrush, cx - 4, cy + 2, 4, 4);
                            g.FillEllipse(eyeBrush, cx + 2, cy + 2, 4, 4);
                        }
                        else // Up
                        {
                            g.FillEllipse(eyeBrush, cx - 4, cy - 6, 4, 4);
                            g.FillEllipse(eyeBrush, cx + 2, cy - 6, 4, 4);
                        }
                    }
                }
            }

            // Overlays
            if (!isStarted || isGameOver)
            {
                using (Brush overlayBrush = new SolidBrush(Color.FromArgb(200, 15, 23, 42)))
                {
                    g.FillRectangle(overlayBrush, this.ClientRectangle);
                }

                using (Font titleFont = new Font("Segoe UI", 36, FontStyle.Bold))
                using (Font subFont = new Font("Segoe UI", 12, FontStyle.Regular))
                {
                    string t = isGameOver ? "GAME OVER" : "SNAKE";
                    Color tc = isGameOver ? Color.FromArgb(239, 68, 68) : headColor;
                    string sub = isGameOver ? string.Format("Điểm của bạn: {0} - Nhấn SPACE để chơi lại", score) : "Nhấn phím mũi tên bất kỳ để bắt đầu";

                    SizeF tSize = g.MeasureString(t, titleFont);
                    SizeF subSize = g.MeasureString(sub, subFont);

                    using (Brush tb = new SolidBrush(tc))
                    using (Brush subb = new SolidBrush(Color.LightGray))
                    {
                        g.DrawString(t, titleFont, tb, new PointF((this.ClientSize.Width - tSize.Width) / 2, this.ClientSize.Height / 2 - 50));
                        g.DrawString(sub, subFont, subb, new PointF((this.ClientSize.Width - subSize.Width) / 2, this.ClientSize.Height / 2 + 10));
                    }
                }
            }
        }

        private void FillRoundedRectangle(Graphics g, Brush brush, Rectangle bounds, int cornerRadius)
        {
            if (cornerRadius == 0)
            {
                g.FillRectangle(brush, bounds);
                return;
            }
            GraphicsPath path = new GraphicsPath();
            int diameter = cornerRadius * 2;
            Rectangle arc = new Rectangle(bounds.Location, new Size(diameter, diameter));
            path.AddArc(arc, 180, 90);
            arc.X = bounds.Right - diameter;
            path.AddArc(arc, 270, 90);
            arc.Y = bounds.Bottom - diameter;
            path.AddArc(arc, 0, 90);
            arc.X = bounds.Left;
            path.AddArc(arc, 90, 90);
            path.CloseFigure();
            g.FillPath(brush, path);
        }
    }
}
