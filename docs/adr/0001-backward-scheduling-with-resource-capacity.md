# Backward scheduling with resource capacity

Status: accepted

We generate a plan by scheduling a meal's actions backwards from the serve time, because the cook chooses when to eat and needs to know when to start. Actions are the schedulable unit and declare the resources they consume; the cook is a capacity-1 resource, so hands-on actions serialize while unattended actions overlap. The scheduler is a deterministic greedy pass rather than an optimizer: it returns a valid, explainable plan and reports the earliest feasible serve time when the requested one is too soon.

## Considered Options

- **Forward scheduling with makespan minimization.** Simpler, but it answers "when can we eat?" instead of "when must I start?", and leaves short components finishing early.
- **Constraint optimization.** Unnecessary for meal-sized graphs and harder to explain, test and debug.

## Consequences

- Plan quality depends on how finely a recipe's actions are authored.
- The scheduler may leave idle gaps rather than packing perfectly.
- Recipe authors must declare action dependencies explicitly.
