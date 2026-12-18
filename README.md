# ProMOX laboratory website

[**English**](https://promox-fei.github.io/) · [**Português**](https://promox-fei.github.io/?lang=pt) · [Research index](https://github.com/ProMOX-FEI/research-index)

This repository hosts the bilingual website of ProMOX, a research group in the Department of Chemical Engineering at Centro Universitário FEI in São Bernardo do Campo, Brazil.

## Maintaining the site

Open `index.html` in a browser to preview the site. Edit the English text and its corresponding `data-pt` attribute together. Check both languages on mobile and desktop before pushing to `main`. GitHub Pages serves the repository root directly.

## Comparing optimization algorithms

The [group logo](assets/promox_logo.svg) depicts a search for an optimum within a feedback loop. Select a point on the contour plot or use **New start** to cycle through examples. Switch algorithms to compare paths from that point. The objective is (u² + 5v²)/2 in the rotated principal axes of the ellipses.

| Algorithm | Update |
| --- | --- |
| Gradient descent | Fixed step size 0.32 |
| Momentum | Heavy-ball method with step size 0.24, momentum coefficient 0.35 and zero initial velocity |
| Coordinate descent | Exact line minimization along alternating horizontal and vertical axes, one axis per step |
| Conjugate gradient | Fletcher–Reeves directions with exact line searches |
| Newton’s method | Full step using the inverse Hessian |

The counter stops when the distance to the minimum is at most one plot unit, independent of screen size. The central ring marks the minimum. Each step can require a different amount of computation. On this two-dimensional positive definite quadratic, Newton’s method reaches the minimum in one step and conjugate gradient in at most two in exact arithmetic. These counts do not generalize to arbitrary objectives.
