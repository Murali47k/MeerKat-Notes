import React from 'react';
import CheckpointMCQ, { type MCQQuestion } from '../CheckpointMCQ';

const QUIZZES: Record<number, MCQQuestion[]> = {
  1: [
    {
      id: 1,
      q: 'What makes a linear regression model "linear"?',
      options: [
        'It can only fit straight lines in raw feature space',
        'It is linear in its parameters (weights), even if features are transformed',
        'The target variable y must always be positive',
        'It uses a step function to make predictions',
      ],
      correct: 1,
      explanation:
        'A model is linear in its parameters if the prediction is a weighted sum of features (or transformed features like x²).',
    },
    {
      id: 2,
      q: 'Why do we include the factor 1/2 in the MSE cost function J(b₀, b₁) = (1/2m) Σ(ŷⁱ − yⁱ)²?',
      options: [
        'It halves the final predictions',
        'It prevents overfitting on small datasets',
        'It cancels the factor of 2 when differentiating, without changing the minimum',
        'It converts MSE into R²',
      ],
      correct: 2,
      explanation:
        'Multiplying a cost function by a positive constant (1/2) does not shift where its minimum occurs, and it cancels the 2 from the power rule.',
    },
    {
      id: 3,
      q: 'In simple linear regression, the OLS optimal slope b₁* equals:',
      options: [
        'Var(x) / Cov(x, y)',
        'Cov(x, y) / Var(x)',
        'ȳ − b₀x̄',
        'Σ(yⁱ − ŷⁱ)',
      ],
      correct: 1,
      explanation:
        'Setting partial derivatives to zero gives b₁* = Cov(x, y) / Var(x), measuring how much y changes per unit change in x.',
    },
    {
      id: 4,
      q: 'Which point is guaranteed to lie on the fitted OLS simple linear regression line?',
      options: [
        'The origin (0, 0)',
        'The sample mean point (x̄, ȳ)',
        'The point with the largest x value',
        'The median of x and zero for y',
      ],
      correct: 1,
      explanation:
        'Because b₀* = ȳ − b₁*x̄, plugging x = x̄ gives ŷ = b₀* + b₁*x̄ = ȳ.',
    },
    {
      id: 5,
      q: 'If you multiply all input values x by 10 (e.g., converting cm to mm), what happens to the OLS slope b₁*?',
      options: [
        'It becomes 10 times larger',
        'It becomes 10 times smaller (b₁* / 10)',
        'It stays unchanged',
        'It becomes 100 times smaller',
      ],
      correct: 1,
      explanation:
        'Cov(10x, y) = 10·Cov(x, y) and Var(10x) = 100·Var(x), so the new slope is b₁* / 10 while predictions remain identical.',
    },
  ],
  2: [
    {
      id: 1,
      q: 'Why do we prepend a column of 1s to the design matrix X in matrix notation?',
      options: [
        'To normalize the feature values to [0, 1]',
        'To absorb the intercept b₀ into the single parameter vector β',
        'To make X a square matrix',
        'To remove outliers automatically',
      ],
      correct: 1,
      explanation:
        'With a leading column of 1s, Xβ computes b₀·1 + b₁x₁ + ... + b_d x_d in one clean matrix-vector product.',
    },
    {
      id: 2,
      q: 'Which condition guarantees a unique closed-form solution β* = (XᵀX)⁻¹Xᵀy?',
      options: [
        'XᵀX is invertible (X has full column rank)',
        'The learning rate α is less than 0.01',
        'All features are strictly positive',
        'The dataset has fewer rows than columns (m < d)',
      ],
      correct: 0,
      explanation:
        '(XᵀX)⁻¹ exists if and only if XᵀX is invertible, meaning no feature is an exact linear combination of other features.',
    },
    {
      id: 3,
      q: 'Geometrically, what is the OLS prediction vector ŷ = Xβ*?',
      options: [
        'A vector perpendicular to y',
        'The orthogonal projection of y onto the column space of X',
        'The average of all rows of X',
        'A unit vector pointing along the first feature',
      ],
      correct: 1,
      explanation:
        'Minimising ||y − Xβ||² finds the closest point to y in col(X), which is its orthogonal projection.',
    },
    {
      id: 4,
      q: 'If a regression model has R² = 0, what does that tell us?',
      options: [
        'The model fits every training point with zero error',
        'The model performs no better than always predicting the mean ȳ',
        'All features are perfectly correlated',
        'The matrix XᵀX is singular',
      ],
      correct: 1,
      explanation:
        'R² = 1 − SS_res / SS_tot. When R² = 0, SS_res = SS_tot, meaning the model explains none of the variance beyond predicting ȳ.',
    },
    {
      id: 5,
      q: 'In Python/NumPy, why is np.linalg.solve(X.T @ X, X.T @ y) preferred over np.linalg.inv(X.T @ X) @ X.T @ y?',
      options: [
        'np.linalg.solve is more numerically stable and faster',
        'np.linalg.inv only works on 2x2 matrices',
        'np.linalg.solve automatically adds L1 regularisation',
        'np.linalg.inv returns integers instead of floats',
      ],
      correct: 0,
      explanation:
        'Solving the linear system directly via Gaussian elimination / LU decomposition avoids explicitly inverting the matrix, improving numerical accuracy and speed.',
    },
  ],
  3: [
    {
      id: 1,
      q: 'When should we prefer Gradient Descent over the closed-form OLS Normal Equations?',
      options: [
        'When the number of features d is very large (e.g. d > 10,000) or data arrives in streams',
        'When there is only 1 feature and 20 rows',
        'When we want an exact analytical solution with zero hyperparameters',
        'When the cost function has no derivatives',
      ],
      correct: 0,
      explanation:
        'OLS matrix inversion scales as O(d³), which becomes prohibitive for large d, whereas each gradient descent step scales linearly in d.',
    },
    {
      id: 2,
      q: 'In the update rule b_j := b_j − α · ∂J/∂b_j, what does the minus sign do?',
      options: [
        'It reverses the sign of the input data',
        'It moves parameters in the direction of steepest descent (downhill) on the loss surface',
        'It forces all weights to stay negative',
        'It doubles the step size on each iteration',
      ],
      correct: 1,
      explanation:
        'The gradient ∂J/∂b_j points uphill (direction of steepest increase); subtracting it steps downhill toward the minimum.',
    },
    {
      id: 3,
      q: 'What happens if the learning rate α is set much too large?',
      options: [
        'The model converges in a single step',
        'Updates overshoot the minimum, causing the loss to oscillate or diverge',
        'The gradients automatically shrink to zero',
        'MSE stops being a convex bowl',
      ],
      correct: 1,
      explanation:
        'A step that is too large jumps past the bottom of the bowl onto a higher slope on the opposite side, causing divergence.',
    },
    {
      id: 4,
      q: 'Which gradient descent variant computes the gradient on a small subset (e.g., 32 samples) per step?',
      options: [
        'Batch Gradient Descent',
        'Stochastic Gradient Descent (SGD)',
        'Mini-batch Gradient Descent',
        'Closed-form OLS',
      ],
      correct: 2,
      explanation:
        'Mini-batch GD balances the stability of Batch GD with the speed and low memory cost of SGD.',
    },
    {
      id: 5,
      q: 'Why is the MSE cost surface friendly for Gradient Descent?',
      options: [
        'It is a convex bowl with a single global minimum and no local minima',
        'It has thousands of local minima that give extra choices',
        'Its gradient is constant everywhere',
        'It does not depend on the learning rate',
      ],
      correct: 0,
      explanation:
        'Because MSE is convex, gradient descent with a well-chosen learning rate cannot get trapped in a false local minimum.',
    },
  ],
  4: [
    {
      id: 1,
      q: 'What problem does Ridge Regression (L2 regularisation) primarily fix in OLS?',
      options: [
        'Non-linear decision boundaries in classification',
        'Explosive weight variance from multicollinearity and overfitting',
        'Missing target labels in unsupervised learning',
        'Slow inference time on a single feature',
      ],
      correct: 1,
      explanation:
        'When features are correlated or d is large, OLS weights can explode. Ridge adds an L2 penalty to shrink weights and stabilise the solution.',
    },
    {
      id: 2,
      q: 'Why should we NEVER regularise the intercept term b₀?',
      options: [
        'Because b₀ is always equal to zero',
        'Penalising b₀ would make predictions depend on arbitrary vertical shifts in y',
        'Because b₀ has no derivative',
        'Because L2 penalty only works on integers',
      ],
      correct: 1,
      explanation:
        'The intercept simply shifts predictions up or down to match the mean of y; shrinking it toward zero introduces unnecessary bias.',
    },
    {
      id: 3,
      q: 'In Ridge Regression, what happens as the regularisation strength λ → ∞?',
      options: [
        'All weights shrink toward zero, and predictions approach the constant mean ȳ',
        'All weights grow toward infinity',
        'The model becomes identical to unregularised OLS',
        'Exactly half of the weights become negative',
      ],
      correct: 0,
      explanation:
        'A huge penalty makes any non-zero weight too costly, forcing w → 0 and leaving only the unpenalised intercept (mean prediction).',
    },
    {
      id: 4,
      q: 'Why is (XᵀX + λI) always invertible for any λ > 0?',
      options: [
        'Adding λI adds λ to every diagonal/eigenvalue, preventing any zero eigenvalues',
        'Adding λI deletes correlated columns from X',
        'λI makes every entry of X equal to 1',
        'It converts the matrix into a 1D vector',
      ],
      correct: 0,
      explanation:
        'Even if XᵀX has zero eigenvalues (from multicollinearity or d > m), shifting them by λ > 0 makes the matrix strictly positive definite and invertible.',
    },
    {
      id: 5,
      q: 'Why must features be standardised before applying Ridge Regression?',
      options: [
        'Otherwise features with smaller numeric scales get unfairly crushed by the penalty',
        'Because Ridge cannot handle negative numbers',
        'Standardisation turns Ridge into Lasso',
        'Standardisation eliminates the need for λ',
      ],
      correct: 0,
      explanation:
        'Because Ridge penalises Σw_j² equally, a feature measured in small units (requiring a larger weight w_j) is penalised much more harshly unless scaled.',
    },
  ],
  5: [
    {
      id: 1,
      q: 'What penalty term does Lasso Regression add to the MSE loss?',
      options: [
        'The sum of squared weights: λ Σ w_j²',
        'The sum of absolute weights (L1 norm): λ Σ |w_j|',
        'The maximum weight: λ max|w_j|',
        'The number of training samples: λm',
      ],
      correct: 1,
      explanation:
        'Lasso (Least Absolute Shrinkage and Selection Operator) uses the L1 penalty λ||w||₁ = λ Σ|w_j|.',
    },
    {
      id: 2,
      q: 'What is the signature property of Lasso compared to Ridge?',
      options: [
        'Lasso has a simple closed-form matrix inverse solution',
        'Lasso drives unimportant feature weights to exactly zero (feature selection)',
        'Lasso never shrinks any weights',
        'Lasso works without any hyperparameter λ',
      ],
      correct: 1,
      explanation:
        'The L1 penalty produces sparse models by setting irrelevant coefficients to identically zero.',
    },
    {
      id: 3,
      q: 'Geometrically, why does Lasso produce exact zeros while Ridge usually does not?',
      options: [
        'The L1 constraint region is a diamond with sharp corners lying on the coordinate axes',
        'The L1 constraint region is a smooth sphere',
        'Lasso uses a steeper learning rate',
        'Ridge only works in 1D',
      ],
      correct: 0,
      explanation:
        'MSE contour ellipses frequently hit the sharp corners of the L1 diamond, where one or more coordinates are exactly zero.',
    },
    {
      id: 4,
      q: 'What does the soft-thresholding step in Coordinate Descent do when a feature’s correlation score |ρ_j| ≤ λ?',
      options: [
        'Doubles the weight w_j',
        'Sets the weight w_j to exactly 0',
        'Leaves w_j unchanged',
        'Halts the algorithm immediately',
      ],
      correct: 1,
      explanation:
        'Soft-thresholding clips small signals within [−λ, λ] directly to 0, creating sparsity.',
    },
    {
      id: 5,
      q: 'What does Elastic Net do when features are strongly correlated?',
      options: [
        'It combines L1 and L2 penalties so correlated features are grouped rather than arbitrarily dropping one',
        'It removes the intercept from the model',
        'It replaces gradient descent with OLS',
        'It sets λ = 0 automatically',
      ],
      correct: 0,
      explanation:
        'Elastic Net blends L1 (sparsity) and L2 (grouping effect) to handle correlated predictors more gracefully than pure Lasso.',
    },
  ],
  6: [
    {
      id: 1,
      q: 'Which statement best summarises the difference between OLS, Ridge, and Lasso?',
      options: [
        'OLS has no penalty, Ridge shrinks weights smoothly (L2), and Lasso zeros out weights (L1)',
        'OLS is for classification, Ridge is for clustering, and Lasso is for regression',
        'All three always produce identical weights when λ > 0',
        'Ridge performs feature selection while Lasso never sets weights to zero',
      ],
      correct: 0,
      explanation:
        'OLS minimises pure MSE; Ridge adds L2 shrinkage; Lasso adds L1 shrinkage that induces exact sparsity.',
    },
    {
      id: 2,
      q: 'When you have many correlated features and want to keep all of them with stable weights, which model is best?',
      options: [
        'Unregularised OLS',
        'Ridge Regression',
        'Lasso Regression',
        'None of the above',
      ],
      correct: 1,
      explanation:
        'Ridge distributes weight smoothly across correlated features, whereas OLS has explosive variance and Lasso arbitrarily picks one.',
    },
    {
      id: 3,
      q: 'If you have 500 features but suspect only 10 actually matter and want an interpretable model, which should you choose?',
      options: [
        'OLS',
        'Ridge Regression',
        'Lasso Regression',
        'OLS without an intercept',
      ],
      correct: 2,
      explanation:
        'Lasso’s L1 penalty performs automatic feature selection, zeroing out the 490 irrelevant features.',
    },
    {
      id: 4,
      q: 'How do Ridge and Lasso behave compared to OLS when a dataset has a high-leverage outlier?',
      options: [
        'Ridge and Lasso are more stable because the penalty resists large weight swings',
        'OLS is the most resistant to outliers',
        'All three shift identically',
        'Ridge and Lasso ignore all non-outlier points',
      ],
      correct: 0,
      explanation:
        'Regularisation penalises large coefficients, preventing the fitted curve from swinging wildly to chase a single outlier.',
    },
    {
      id: 5,
      q: 'In high dimensions where features exceed samples (d > m), which methods can still produce a well-defined fit?',
      options: [
        'Only OLS',
        'Ridge and Lasso',
        'None: d > m is impossible for any linear model',
        'Only OLS without standardisation',
      ],
      correct: 1,
      explanation:
        'OLS fails because XᵀX is singular when d > m, whereas Ridge (always invertible) and Lasso (selects ≤ m features) handle it cleanly.',
    },
  ],
  7: [
    {
      id: 1,
      q: 'What are the three components of expected test prediction error?',
      options: [
        'Training Error + Validation Error + Test Error',
        'Bias² + Variance + Irreducible Noise',
        'Slope + Intercept + Residual',
        'Precision + Recall + F1',
      ],
      correct: 1,
      explanation:
        'Expected squared test error decomposes into Bias² (underfitting error), Variance (sensitivity to training sample), and σ² (irreducible noise).',
    },
    {
      id: 2,
      q: 'A model with high Bias and low Variance (e.g., fitting a straight line to a sine wave) is:',
      options: [
        'Overfitting',
        'Underfitting',
        'At the optimal sweet spot',
        'Memorising noise',
      ],
      correct: 1,
      explanation:
        'A model that is too simple cannot capture the true pattern (high bias), though it barely changes across samples (low variance).',
    },
    {
      id: 3,
      q: 'As you increase polynomial degree from 1 to 9 on a small noisy dataset, what typically happens?',
      options: [
        'Bias decreases and Variance increases',
        'Bias increases and Variance decreases',
        'Both Bias and Variance drop to zero',
        'Irreducible noise drops to zero',
      ],
      correct: 0,
      explanation:
        'More flexible models fit the true curve better (lower bias) but also chase random noise in each sample (higher variance).',
    },
    {
      id: 4,
      q: 'How does increasing the regularisation strength λ move a model along the bias-variance spectrum?',
      options: [
        'It decreases bias and increases variance',
        'It increases bias slightly while reducing variance',
        'It reduces irreducible noise σ²',
        'It has no effect on bias or variance',
      ],
      correct: 1,
      explanation:
        'Regularisation constrains weights, trading a small amount of bias for a large drop in variance up to the sweet spot λ*.',
    },
    {
      id: 5,
      q: 'Why can Total Test Error never drop below the irreducible noise σ²?',
      options: [
        'Because σ² comes from random noise inherent in the data-generating process',
        'Because gradient descent always stops early',
        'Because R² is always less than 0.5',
        'Because computers have floating-point rounding',
      ],
      correct: 0,
      explanation:
        'Irreducible noise is unpredictable randomness in y itself; no model can predict pure noise on unseen data.',
    },
  ],
  8: [
    {
      id: 1,
      q: 'Why is Ordinary Linear Regression unsuitable for binary classification (y ∈ {0, 1})?',
      options: [
        'Its predictions are unbounded (−∞, +∞) and extreme points violently shift the threshold',
        'It can only output 0 or 1',
        'It requires the sigmoid function',
        'It cannot accept numerical features',
      ],
      correct: 0,
      explanation:
        'A straight line can predict probabilities below 0 or above 1, and distant correct points produce huge squared errors that distort the boundary.',
    },
    {
      id: 2,
      q: 'If an event has probability p = 0.8, what are its Odds = p / (1 − p)?',
      options: [
        '0.8',
        '4',
        '0.2',
        '1.25',
      ],
      correct: 1,
      explanation:
        'Odds = 0.8 / (1 − 0.8) = 0.8 / 0.2 = 4 (4 to 1 in favor).',
    },
    {
      id: 3,
      q: 'What does Logistic Regression assume is a linear function of the input features x?',
      options: [
        'The probability p directly',
        'The log-odds (logit): ln(p / (1 − p)) = wᵀx + b',
        'The squared error',
        'The sigmoid derivative',
      ],
      correct: 1,
      explanation:
        'The logit transforms (0, 1) to (−∞, +∞), allowing us to model log-odds linearly as z = wᵀx + b.',
    },
    {
      id: 4,
      q: 'What is the output of the sigmoid function σ(z) = 1 / (1 + e⁻ᶻ) at z = 0?',
      options: [
        '0',
        '0.5',
        '1',
        'e',
      ],
      correct: 1,
      explanation:
        'σ(0) = 1 / (1 + e⁰) = 1 / (1 + 1) = 0.5, which corresponds to equal 1-to-1 odds.',
    },
    {
      id: 5,
      q: 'With threshold τ = 0.5, what is the shape of the Logistic Regression decision boundary wᵀx + b = 0 in feature space?',
      options: [
        'An S-shaped curve',
        'A flat linear hyperplane (a line in 2D)',
        'A circle',
        'A parabola',
      ],
      correct: 1,
      explanation:
        'Even though sigmoid is non-linear, σ(wᵀx + b) ≥ 0.5 is equivalent to wᵀx + b ≥ 0, which is a linear hyperplane.',
    },
  ],
  9: [
    {
      id: 1,
      q: 'Why do we NOT use Mean Squared Error (MSE) to train Logistic Regression?',
      options: [
        'MSE with sigmoid is non-convex and suffers from flat plateaus with vanishing gradients',
        'MSE is only defined for negative numbers',
        'MSE cannot be differentiated',
        'MSE always gives 100% accuracy',
      ],
      correct: 0,
      explanation:
        'Wrapping MSE around the saturating sigmoid creates flat regions where gradients nearly vanish, stalling gradient descent.',
    },
    {
      id: 2,
      q: 'In Binary Cross-Entropy loss, what happens if the true label is y = 1 and the model confidently predicts p = 0.001?',
      options: [
        'The loss −ln(p) is near zero',
        'The loss −ln(p) becomes very large, producing a strong gradient to fix the mistake',
        'The loss equals 0.5',
        'The update stops immediately',
      ],
      correct: 1,
      explanation:
        '−ln(0.001) ≈ 6.91, heavily penalising confident wrong predictions and giving a steep gradient.',
    },
    {
      id: 3,
      q: 'Does Logistic Regression have a closed-form matrix solution like OLS?',
      options: [
        'Yes, w = (XᵀX)⁻¹Xᵀy',
        'No, because the parameters sit inside the non-linear sigmoid, so we use iterative Gradient Descent',
        'Yes, by taking the square root of XᵀX',
        'Only when there are 2 features',
      ],
      correct: 1,
      explanation:
        'Setting the BCE gradient to zero yields a non-linear equation with no closed-form solution, so iterative optimisation is required.',
    },
    {
      id: 4,
      q: 'What happens to unregularised Logistic Regression if the training data is perfectly linearly separable?',
      options: [
        'The weights diverge toward infinity (||w|| → ∞) to push σ(z) toward exact 0 and 1',
        'The model stops with all weights equal to 0',
        'The loss becomes negative',
        'It automatically switches to OLS',
      ],
      correct: 0,
      explanation:
        'Because σ(z) only reaches 0 or 1 at z = ±∞, unregularised gradient descent keeps growing ||w|| indefinitely unless L2 regularisation is added.',
    },
    {
      id: 5,
      q: 'In the NumPy implementation of Logistic Regression, why do we clip z to [−30, 30] and p to [1e-15, 1 - 1e-15]?',
      options: [
        'To prevent numerical overflow in exp(−z) and log(0) errors',
        'To force all predictions to be 0.5',
        'To speed up matrix multiplication by 100x',
        'To remove outliers from X',
      ],
      correct: 0,
      explanation:
        'Clipping keeps exp(−z) and log(p) finite and numerically stable during training.',
    },
  ],
  10: [
    {
      id: 1,
      q: 'In a confusion matrix, which two cells are used to compute Precision?',
      options: [
        'TP and FN',
        'TP and FP',
        'TN and FP',
        'TP and TN',
      ],
      correct: 1,
      explanation:
        'Precision = TP / (TP + FP). It measures how many of the model’s positive predictions were actually positive.',
    },
    {
      id: 2,
      q: 'Which metric answers: "Of all the actual positive cases, how many did the model catch?"',
      options: [
        'Accuracy',
        'Precision',
        'Recall',
        'Specificity',
      ],
      correct: 2,
      explanation:
        'Recall = TP / (TP + FN) measures the fraction of actual positives that were correctly identified.',
    },
    {
      id: 3,
      q: 'Why does F1-score use the harmonic mean of Precision and Recall instead of a simple average?',
      options: [
        'Harmonic mean is always larger than the simple average',
        'Harmonic mean heavily penalises extreme imbalance, so both Precision and Recall must be high for F1 to be high',
        'Simple average cannot be computed on percentages',
        'Harmonic mean ignores True Positives',
      ],
      correct: 1,
      explanation:
        'If Precision = 1.0 and Recall = 0.02, a simple average is 0.51, whereas F1 is only ~0.04, exposing the poor recall.',
    },
    {
      id: 4,
      q: 'In the F_beta score, when should you choose beta = 2 (F2-score) instead of beta = 1?',
      options: [
        'When False Positives are much more costly than False Negatives',
        'When Recall is more important than Precision (missing a positive is very costly)',
        'When the dataset has no negative examples',
        'When you want to ignore Recall completely',
      ],
      correct: 1,
      explanation:
        'beta > 1 gives more weight to Recall, which is ideal in medical screening or fraud detection where missing a positive is costly.',
    },
    {
      id: 5,
      q: 'If a spam filter has 95% Precision and 60% Recall, what does the 95% Precision mean?',
      options: [
        '95% of all emails in the inbox are spam',
        '95% of emails flagged as spam by the filter are truly spam',
        'The filter catches 95% of all spam emails',
        'Only 5% of all emails are misclassified',
      ],
      correct: 1,
      explanation:
        'Precision focuses on the predicted positives: 95% of the emails the filter marked as spam were actually spam.',
    },
  ],
  11: [
    {
      id: 1,
      q: 'On a skewed dataset with 990 healthy patients and 10 sick patients, a model that predicts "healthy" for everyone gets:',
      options: [
        '1% Accuracy and 100% Recall',
        '99% Accuracy and 0% Recall',
        '50% Accuracy and 50% Precision',
        '100% F1-Score',
      ],
      correct: 1,
      explanation:
        'Predicting all negatives gets 990/1000 = 99% accuracy, but catches 0 of the 10 sick patients (0% Recall).',
    },
    {
      id: 2,
      q: 'What is Specificity (True Negative Rate)?',
      options: [
        'TP / (TP + FN)',
        'TN / (TN + FP)',
        'TP / (TP + FP)',
        'FP / (TN + FP)',
      ],
      correct: 1,
      explanation:
        'Specificity = TN / (TN + FP) measures how well the model correctly identifies actual negatives.',
    },
    {
      id: 3,
      q: 'What does an ROC curve plot?',
      options: [
        'Precision vs Recall across all thresholds',
        'True Positive Rate (Sensitivity) vs False Positive Rate (1 - Specificity) across all thresholds',
        'Accuracy vs Loss over training epochs',
        'F1-score vs beta',
      ],
      correct: 1,
      explanation:
        'The ROC curve traces TPR (Sensitivity) against FPR (1 - Specificity) as the classification threshold varies from 1 down to 0.',
    },
    {
      id: 4,
      q: 'What does an ROC-AUC score of 0.5 mean?',
      options: [
        'A perfect classifier',
        'The model is no better than random guessing',
        'The model has 50% Precision on every dataset',
        'The dataset is 50% positive',
      ],
      correct: 1,
      explanation:
        'An AUC of 0.5 corresponds to the diagonal random-guessing line; 1.0 is a perfect ranking.',
    },
    {
      id: 5,
      q: 'Why is the Precision-Recall (PR) curve often preferred over the ROC curve on heavily skewed datasets?',
      options: [
        'PR curves ignore True Negatives, so a huge number of easy negatives cannot hide poor positive-class performance',
        'PR curves always give higher scores than ROC curves',
        'ROC curves cannot be plotted for binary classification',
        'PR curves do not depend on the threshold',
      ],
      correct: 0,
      explanation:
        'Because Precision = TP / (TP + FP) and Recall = TP / (TP + FN) do not use TN, the PR curve stays honest when negatives vastly outnumber positives.',
    },
  ],
  12: [
    {
      id: 1,
      q: 'What is the main goal of a linear Support Vector Machine (SVM)?',
      options: [
        'Minimise the sum of squared errors across all points',
        'Find the separating hyperplane with the widest possible margin (street) between classes',
        'Cluster data into K groups without labels',
        'Predict probabilities using the sigmoid function',
      ],
      correct: 1,
      explanation:
        'SVM maximises the distance between the decision boundary and the nearest data points from each class.',
    },
    {
      id: 2,
      q: 'Which data points actually determine the position of the SVM decision boundary?',
      options: [
        'Only the points farthest from the boundary',
        'Only the Support Vectors (the closest points on or inside the margin)',
        'Every single point equally',
        'Only the class centroids',
      ],
      correct: 1,
      explanation:
        'If you remove non-support-vector points far from the street, the optimal SVM boundary does not move at all.',
    },
    {
      id: 3,
      q: 'In SVM, the width of the margin is 2 / ||w||. To maximise the margin, we:',
      options: [
        'Maximise ||w||',
        'Minimise 0.5 * ||w||^2',
        'Set w = 0',
        'Ignore the bias b',
      ],
      correct: 1,
      explanation:
        'Maximising 2 / ||w|| is mathematically equivalent to minimising 0.5 * ||w||^2, which is a clean convex quadratic problem.',
    },
    {
      id: 4,
      q: 'In a Soft Margin SVM, what happens when you set the regularisation parameter C very small?',
      options: [
        'The street becomes wider and tolerates more margin violations (higher bias, lower variance)',
        'The street becomes razor-thin and tries to classify every outlier',
        'The model switches to logistic regression',
        'Support vectors are deleted',
      ],
      correct: 0,
      explanation:
        'A small C lowers the penalty for margin violations, allowing a wider, calmer street that resists outliers.',
    },
    {
      id: 5,
      q: 'What loss function does Soft Margin SVM use to penalise points on the wrong side of the margin?',
      options: [
        'Mean Squared Error',
        'Hinge Loss: max(0, 1 - y * (w^T x + b))',
        'Binary Cross-Entropy',
        'Absolute Error',
      ],
      correct: 1,
      explanation:
        'Hinge loss is 0 for points safely outside the margin (y*(w^T x + b) >= 1) and grows linearly for violations.',
    },
  ],
  13: [
    {
      id: 1,
      q: 'Why do we need the Kernel Trick in SVMs?',
      options: [
        'To speed up linear regression',
        'To separate non-linearly separable data without explicitly computing high-dimensional feature coordinates',
        'To remove all support vectors',
        'To convert regression into clustering',
      ],
      correct: 1,
      explanation:
        'Kernels compute dot products in a higher-dimensional space directly from the original 2D/3D points, saving massive computation.',
    },
    {
      id: 2,
      q: 'What does a kernel function K(x_i, x_j) actually compute?',
      options: [
        'The Euclidean distance between x_i and x_j',
        'The dot product phi(x_i)^T phi(x_j) in a transformed feature space',
        'The average of all features',
        'The probability of class 1',
      ],
      correct: 1,
      explanation:
        'A valid kernel returns the inner product in the mapped feature space without ever constructing the vector phi(x) explicitly.',
    },
    {
      id: 3,
      q: 'Which kernel is best suited for concentric circles or complex curved boundaries?',
      options: [
        'Linear Kernel',
        'RBF (Gaussian) Kernel',
        'Zero Kernel',
        'Identity Matrix',
      ],
      correct: 1,
      explanation:
        'The RBF kernel measures local similarity exp(-gamma * ||x_i - x_j||^2), easily wrapping around circles and islands.',
    },
    {
      id: 4,
      q: 'In the RBF kernel K(x, z) = exp(-gamma * ||x - z||^2), what happens if gamma is set too large?',
      options: [
        'The boundary becomes a straight line',
        'Each point only influences its immediate neighborhood, creating tight islands and overfitting',
        'The model underfits with high bias',
        'Training accuracy drops to 0%',
      ],
      correct: 1,
      explanation:
        'Large gamma makes the Gaussian bell very narrow, causing the boundary to hug individual training points (high variance / overfitting).',
    },
    {
      id: 5,
      q: 'How does the Polynomial kernel K(x, z) = (x^T z + c)^d behave when d = 1 and c = 0?',
      options: [
        'It becomes the RBF kernel',
        'It reduces to the standard Linear kernel',
        'It becomes undefined',
        'It always gives 100% accuracy',
      ],
      correct: 1,
      explanation:
        'With d = 1 and c = 0, (x^T z + 0)^1 = x^T z, which is the exact linear dot product.',
    },
  ],
  14: [
    {
      id: 1,
      q: 'Why is k-Nearest Neighbors (k-NN) called a "lazy learner"?',
      options: [
        'It only trains for 1 epoch',
        'It stores the training data and does no work until a prediction is requested',
        'It ignores half of the features',
        'It always predicts the majority class',
      ],
      correct: 1,
      explanation:
        'k-NN has no training phase or learned weights; all distance computations happen at prediction time.',
    },
    {
      id: 2,
      q: 'What happens in k-NN when you choose k = 1?',
      options: [
        'The model has high bias and underfits',
        'The decision boundary becomes jagged and very sensitive to noise (high variance / overfitting)',
        'Every point is predicted as the global mean',
        'Distance metrics stop mattering',
      ],
      correct: 1,
      explanation:
        'With k = 1, a single noisy outlier creates an island around itself, causing overfitting.',
    },
    {
      id: 3,
      q: 'How does distance-weighted voting improve k-NN?',
      options: [
        'It gives closer neighbors a stronger vote (e.g. 1 / d) than farther neighbors',
        'It deletes all neighbors farther than 1 unit',
        'It forces k to always equal 1',
        'It removes the need for feature scaling',
      ],
      correct: 0,
      explanation:
        'Weighting votes by 1/d ensures that a very close neighbor counts more than a distant one.',
    },
    {
      id: 4,
      q: 'Why is feature standardisation important before running k-NN with Euclidean distance?',
      options: [
        'Features with larger numeric ranges would otherwise dominate the distance calculation',
        'Euclidean distance cannot handle negative numbers',
        'Standardisation turns k-NN into linear regression',
        'It reduces k to 1 automatically',
      ],
      correct: 0,
      explanation:
        'A feature ranging from 0 to 100,000 will completely drown out a feature ranging from 0 to 1 unless both are scaled.',
    },
    {
      id: 5,
      q: 'Which distance metric measures the angle between two vectors rather than their straight-line distance?',
      options: [
        'Euclidean distance',
        'Manhattan distance',
        'Cosine distance (1 - cosine similarity)',
        'Hamming distance',
      ],
      correct: 2,
      explanation:
        'Cosine similarity/distance is widely used for text and high-dimensional embeddings because it focuses on direction rather than magnitude.',
    },
  ],
  15: [
    {
      id: 1,
      q: 'What does Bayes’ theorem compute in a Naive Bayes classifier?',
      options: [
        'The Euclidean distance to the nearest centroid',
        'The posterior probability P(y | x) of a class given the observed features',
        'The margin width between two hyperplanes',
        'The sum of squared residuals',
      ],
      correct: 1,
      explanation:
        'Bayes’ theorem updates the prior P(y) with the likelihood P(x | y) to give the posterior P(y | x).',
    },
    {
      id: 2,
      q: 'Why is Naive Bayes called "naive"?',
      options: [
        'It assumes all features are conditionally independent given the class label',
        'It only works on 1 feature',
        'It cannot handle text data',
        'It uses a random number generator to classify',
      ],
      correct: 0,
      explanation:
        'It assumes P(x_1, x_2 | y) = P(x_1 | y) * P(x_2 | y), ignoring correlations between features.',
    },
    {
      id: 3,
      q: 'What problem does Laplace smoothing (adding alpha = 1) solve in Naive Bayes?',
      options: [
        'Overfitting in deep neural networks',
        'The zero-probability problem when an unseen word/feature has count 0 in a class',
        'Multicollinearity in OLS',
        'Slow matrix inversion',
      ],
      correct: 1,
      explanation:
        'Without smoothing, a single unseen word gives P(word | class) = 0, wiping out the entire product of probabilities.',
    },
    {
      id: 4,
      q: 'Why do Naive Bayes implementations usually sum log-probabilities instead of multiplying raw probabilities?',
      options: [
        'To prevent floating-point underflow when multiplying many small probabilities',
        'Because logs make all probabilities positive',
        'Because multiplication is not allowed in Python',
        'To turn Naive Bayes into k-NN',
      ],
      correct: 0,
      explanation:
        'Multiplying dozens of small numbers like 0.001 can underflow to 0.0 in float64; taking logs turns products into safe sums.',
    },
    {
      id: 5,
      q: 'Which real-world task is Naive Bayes famously fast and effective for?',
      options: [
        'Spam filtering and text classification',
        '3D image rendering',
        'Training 100-layer convolutional networks',
        'Sorting arrays',
      ],
      correct: 0,
      explanation:
        'Text classification has thousands of word features, and Naive Bayes trains in a single linear pass over the counts.',
    },
  ],
  16: [
    {
      id: 1,
      q: 'What does Impurity (Gini or Entropy) equal for a "pure" node where all samples belong to one class?',
      options: [
        '1.0',
        '0.0',
        '0.5',
        'Infinity',
      ],
      correct: 1,
      explanation:
        'When 100% of samples belong to a single class, there is zero uncertainty, so both Gini Impurity and Entropy equal 0.',
    },
    {
      id: 2,
      q: 'How does a Decision Tree choose the best feature and threshold to split a node?',
      options: [
        'It picks the split that gives the highest Information Gain (largest drop in impurity)',
        'It picks a feature completely at random',
        'It always splits on the first column',
        'It minimises the number of training samples',
      ],
      correct: 0,
      explanation:
        'At each node, the tree tests candidate splits and picks the one that maximises Information Gain.',
    },
    {
      id: 3,
      q: 'How do Gini Impurity and Entropy differ in practice?',
      options: [
        'Gini is faster to compute (no logarithm) and ranges up to 0.5 for 2 classes, while Entropy uses log2 and ranges up to 1.0',
        'Entropy can only be used for regression',
        'Gini always builds trees twice as deep',
        'Entropy ignores class probabilities',
      ],
      correct: 0,
      explanation:
        'Both measure node impurity similarly, though Gini avoids computing logarithms and slightly favors isolating the most frequent class.',
    },
    {
      id: 4,
      q: 'What happens if you let a Decision Tree grow with no max_depth limit until every leaf is pure?',
      options: [
        'It underfits with high bias',
        'It memorises noise in the training data and overfits (high variance)',
        'It turns into a linear classifier',
        'Information gain becomes negative',
      ],
      correct: 1,
      explanation:
        'An unconstrained tree creates tiny leaves for individual noisy points, leading to severe overfitting.',
    },
    {
      id: 5,
      q: 'In a 3-class node with counts [4, 4, 4], which statement is true?',
      options: [
        'Impurity is at its maximum because all 3 classes are equally mixed',
        'Impurity is 0',
        'Information gain is 0 for any future split',
        'The node is already a pure leaf',
      ],
      correct: 0,
      explanation:
        'A uniform mix across all classes has the highest possible uncertainty/impurity.',
    },
  ],
  17: [
    {
      id: 1,
      q: 'In a Regression Tree, what value does a leaf node predict for any point landing in it?',
      options: [
        'The majority class label',
        'The mean (average) target value y of the training points in that leaf',
        'Always 0',
        'A straight linear regression line',
      ],
      correct: 1,
      explanation:
        'Regression trees output piecewise-constant predictions equal to the sample mean of each leaf.',
    },
    {
      id: 2,
      q: 'What criterion does a Regression Tree use to choose each split?',
      options: [
        'Maximising Gini Impurity',
        'Maximising Variance / MSE Reduction',
        'Maximising Hinge Loss',
        'Minimising Cosine Similarity',
      ],
      correct: 1,
      explanation:
        'Instead of Gini or Entropy, regression trees pick the split that reduces the weighted MSE (variance) of the children the most.',
    },
    {
      id: 3,
      q: 'What does Cost-Complexity Pruning (alpha) do?',
      options: [
        'It adds a penalty alpha * |T| for the number of leaves, pruning splits that do not reduce MSE enough',
        'It forces the tree to grow deeper',
        'It standardises all input features',
        'It converts MSE into Entropy',
      ],
      correct: 0,
      explanation:
        'Cost-complexity pruning balances accuracy and tree size: if a split reduces error by less than alpha, it is pruned away.',
    },
    {
      id: 4,
      q: 'As you increase the pruning parameter alpha from 0 to a large value, what happens to the tree?',
      options: [
        'The number of leaves increases',
        'The number of leaves decreases (simpler tree, higher bias, lower variance)',
        'Test MSE always drops to 0',
        'The tree becomes non-binary',
      ],
      correct: 1,
      explanation:
        'Larger alpha penalises extra leaves more heavily, trimming the tree back toward a simpler model.',
    },
    {
      id: 5,
      q: 'Why can a single Regression Tree NOT extrapolate smoothly outside the range of training x values?',
      options: [
        'Because its predictions are flat horizontal steps equal to the boundary leaf means',
        'Because it uses the sigmoid function',
        'Because it requires gradient descent',
        'Because MSE is non-convex',
      ],
      correct: 0,
      explanation:
        'Any x beyond the outermost split simply falls into the edge leaf and receives that leaf’s constant mean.',
    },
  ],
  18: [
    {
      id: 1,
      q: 'What is Bootstrap sampling in Bagging?',
      options: [
        'Splitting the data sequentially without replacement',
        'Drawing m rows randomly WITH replacement from the training set',
        'Deleting the minority class',
        'Sorting features by variance',
      ],
      correct: 1,
      explanation:
        'Sampling with replacement creates slightly different datasets for each tree while keeping the sample size equal to m.',
    },
    {
      id: 2,
      q: 'What error component does Bagging primarily reduce?',
      options: [
        'Irreducible noise',
        'Variance (overfitting)',
        'Bias only',
        'Feature count',
      ],
      correct: 1,
      explanation:
        'Averaging many independent high-variance trees cancels out random fluctuations and drops overall variance.',
    },
    {
      id: 3,
      q: 'What extra idea turns Bagging into a Random Forest?',
      options: [
        'Using only 1 tree',
        'Considering only a random subset of features at each split to decorrelate the trees',
        'Training trees sequentially on residuals',
        'Removing all leaves',
      ],
      correct: 1,
      explanation:
        'Feature randomness stops one dominant feature from appearing at the root of every tree, lowering tree correlation rho.',
    },
    {
      id: 4,
      q: 'Roughly what fraction of unique rows are left out (out-of-bag) in each bootstrap sample?',
      options: ['0%', '37%', '50%', '90%'],
      correct: 1,
      explanation:
        'Each row has a (1 - 1/m)^m ≈ 1/e ≈ 36.8% chance of not being drawn in a bootstrap sample.',
    },
    {
      id: 5,
      q: 'In Var(avg) = rho*sigma^2 + ((1-rho)/B)*sigma^2, why does adding more trees B eventually plateau?',
      options: [
        'Because the first term rho*sigma^2 does not shrink as B grows',
        'Because sigma^2 grows with B',
        'Because trees stop splitting',
        'Because B must be less than 10',
      ],
      correct: 0,
      explanation:
        'Correlation rho between trees sets a lower floor on how much averaging alone can reduce variance.',
    },
  ],
  19: [
    {
      id: 1,
      q: 'How are trees trained in Gradient Boosting?',
      options: [
        'In parallel on random bootstrap samples',
        'Sequentially, where each new tree fits the mistakes (residuals) of the previous ensemble',
        'Completely independently with no loss function',
        'Only using depth-100 trees',
      ],
      correct: 1,
      explanation:
        'Boosting is an additive sequential model where each weak learner corrects the errors left behind.',
    },
    {
      id: 2,
      q: 'For MSE loss L = 0.5*(y - F(x))^2, what is the negative gradient with respect to F(x)?',
      options: ['F(x)', 'The residual (y - F(x))', '0', 'y^2'],
      correct: 1,
      explanation:
        'Differentiating gives -(F(x) - y) = y - F(x), which is exactly the residual.',
    },
    {
      id: 3,
      q: 'What does a small learning rate (eta) do in Gradient Boosting?',
      options: [
        'Makes each tree’s correction smaller, reducing overfitting (usually paired with more trees)',
        'Causes immediate divergence',
        'Removes the need for residuals',
        'Turns boosting into k-NN',
      ],
      correct: 0,
      explanation:
        'Shrinkage forces the ensemble to take careful, small steps toward the target.',
    },
    {
      id: 4,
      q: 'Which error component does Boosting primarily target?',
      options: ['Bias', 'Irreducible noise', 'Memory usage', 'Feature scaling'],
      correct: 0,
      explanation:
        'By combining weak (high-bias) learners sequentially, boosting builds a much more accurate low-bias model.',
    },
    {
      id: 5,
      q: 'What is the starting prediction F_0(x) in standard regression Gradient Boosting?',
      options: ['Always 0', 'A simple constant like the mean of y', 'The maximum feature value', 'A random vector'],
      correct: 1,
      explanation:
        'Starting at the mean gives the best constant MSE baseline before adding residual trees.',
    },
  ],
  20: [
    {
      id: 1,
      q: 'In 5-fold cross-validation, how many times is each sample used for validation?',
      options: ['0 times', 'Exactly 1 time', '4 times', '5 times'],
      correct: 1,
      explanation:
        'Each fold serves as the validation set exactly once and as part of the training set 4 times.',
    },
    {
      id: 2,
      q: 'Which of the following is a hyperparameter (not learned directly from training data)?',
      options: ['Linear regression slope b1', 'Decision tree max_depth', 'Logistic regression weight w1', 'Residual e'],
      correct: 1,
      explanation:
        'max_depth is set before training begins, whereas weights and slopes are learned during fitting.',
    },
    {
      id: 3,
      q: 'Why is Random Search often preferred over Grid Search when tuning many hyperparameters?',
      options: [
        'It explores more distinct values of the most important hyperparameters within the same budget',
        'It guarantees finding the exact global minimum',
        'It does not require cross-validation',
        'It only tests 1 combination',
      ],
      correct: 0,
      explanation:
        'Grid Search wastes evaluations testing the same value of an important parameter repeatedly across unimportant ones.',
    },
    {
      id: 4,
      q: 'When should you evaluate your model on the final held-out Test Set?',
      options: [
        'After every single hyperparameter trial',
        'Only once at the very end, after selecting the best model via cross-validation',
        'Before splitting the data',
        'Never',
      ],
      correct: 1,
      explanation:
        'Repeatedly tuning against the test set leaks information and gives an overly optimistic estimate.',
    },
    {
      id: 5,
      q: 'Why is K-fold CV more reliable than a single train/validation split?',
      options: [
        'It averages performance across K different splits, reducing luck/variance in the score',
        'It makes the dataset K times larger in reality',
        'It eliminates the need for labels',
        'It removes all bias',
      ],
      correct: 0,
      explanation:
        'Every point gets validated once, giving a much stabler estimate of generalisation error.',
    },
  ],
  21: [
    {
      id: 1,
      q: 'Which of the following is a classic example of data leakage?',
      options: [
        'Fitting a StandardScaler on the entire dataset BEFORE splitting into train and test',
        'Fitting a StandardScaler only on X_train and calling .transform() on X_test',
        'Using One-Hot Encoding inside a Pipeline',
        'Evaluating once on a held-out test set',
      ],
      correct: 0,
      explanation:
        'Fitting on all data lets the test set’s mean and variance leak into the training transformation.',
    },
    {
      id: 2,
      q: 'Which family of models generally does NOT require feature scaling?',
      options: ['k-Nearest Neighbors', 'SVM with RBF kernel', 'Decision Trees & Random Forests', 'Ridge & Lasso Regression'],
      correct: 2,
      explanation:
        'Tree splits only compare thresholds on one feature at a time, so scaling leaves tree structure unchanged.',
    },
    {
      id: 3,
      q: 'What is imputation?',
      options: [
        'Removing duplicate columns',
        'Filling in missing values (e.g., with the training mean or median)',
        'Multiplying all weights by lambda',
        'Shuffling the rows',
      ],
      correct: 1,
      explanation:
        'Imputation replaces missing entries so algorithms that require complete numeric inputs can run cleanly.',
    },
    {
      id: 4,
      q: 'Which encoding is best for an unordered categorical feature like "Color" = {Red, Green, Blue}?',
      options: ['One-Hot Encoding', 'Multiplying by 100', 'Ordinal Encoding (Red=1, Green=2, Blue=3)', 'Imputation'],
      correct: 0,
      explanation:
        'One-Hot Encoding avoids inventing a fake numeric ordering between unrelated categories.',
    },
    {
      id: 5,
      q: 'Why should preprocessing steps be wrapped inside a Pipeline during cross-validation?',
      options: [
        'It ensures scalers and imputers are fit strictly on each training fold, preventing leakage',
        'It disables validation folds',
        'It increases training error on purpose',
        'It replaces the classifier',
      ],
      correct: 0,
      explanation:
        'A Pipeline automatically keeps validation data isolated during every CV fold.',
    },
  ],
  22: [
    {
      id: 1,
      q: 'What does setting class_weight="balanced" do on an imbalanced dataset?',
      options: [
        'Deletes 90% of the data',
        'Penalises errors on the rare minority class more heavily during training',
        'Sets all predictions to 0.5',
        'Removes the threshold',
      ],
      correct: 1,
      explanation:
        'Higher weights on rare classes force the loss function to care about catching minority examples.',
    },
    {
      id: 2,
      q: 'What happens when you lower the decision threshold tau from 0.5 to 0.2?',
      options: [
        'Recall typically increases while Precision typically decreases',
        'Precision increases while Recall drops to 0',
        'Both Precision and Recall drop to 0',
        'Nothing changes',
      ],
      correct: 0,
      explanation:
        'A lower threshold flags more examples as positive, catching more true positives (higher recall) but also adding more false alarms (lower precision).',
    },
    {
      id: 3,
      q: 'When using resampling (like oversampling or SMOTE), where should it be applied?',
      options: [
        'On the entire dataset before splitting',
        'ONLY on the training set (inside each CV fold)',
        'Only on the test set',
        'Never during training',
      ],
      correct: 1,
      explanation:
        'Oversampling before splitting leaks near-duplicate samples into the test set, producing fake high scores.',
    },
    {
      id: 4,
      q: 'If a bank says "catching 90% of fraud matters more than avoiding a few extra false alerts", what should you do?',
      options: [
        'Raise tau to 0.99',
        'Lower tau to increase Recall (sensitivity) while keeping Precision acceptable',
        'Optimise strictly for Accuracy',
        'Drop all fraud examples',
      ],
      correct: 1,
      explanation:
        'Lowering the threshold trades a bit of precision for much higher recall on the critical minority class.',
    },
    {
      id: 5,
      q: 'Why is the default threshold tau = 0.5 often suboptimal on imbalanced datasets?',
      options: [
        'Because the best tradeoff between false positives and false negatives depends on class rarity and error costs',
        'Because probabilities can never exceed 0.5',
        'Because F1 is always 0 at 0.5',
        'Because 0.5 is only valid for regression',
      ],
      correct: 0,
      explanation:
        'Tuning tau on validation data aligns the model’s decisions directly with the metric and cost that matter.',
    },
  ],
};

export default function ChapterQuiz({ chapter }: { chapter: number }) {
  const questions = QUIZZES[chapter] || [];
  return <CheckpointMCQ questions={questions} />;
}
