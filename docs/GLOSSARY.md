# Malagueta

Malagueta turns recipes into an executable cooking plan for a meal.

## Language

**Recipe**:
A set of cooking instructions for one dish, written for a fixed number of portions.
_Avoid_: Dish, formula

**Measurement System**:
The metric or imperial system a recipe declares for its ingredients.
_Avoid_: Unit system, measure

**Measurement Unit**:
The unit attached to an ingredient's numeric quantity, or the shared `to-taste` marker.
_Avoid_: Measure, amount

**Optional Ingredient**:
An ingredient the cook may omit without replacing it.
_Avoid_: Extra, add-on

**Meal**:
A collection of recipes prepared and served together.
_Avoid_: Menu, dinner

**Component**:
A part of a recipe that is prepared and served as a unit.
_Avoid_: Section, part

**Step**:
A coarse instruction a cook reads, grouping the actions that carry it out.
_Avoid_: Phase, stage

**Action**:
An atomic timed unit of work that a plan places, such as "place the fish in the oven".
_Avoid_: Task, substep

**Estimated Duration**:
A planned duration whose real endpoint is the action's completion criterion, not the clock.
_Avoid_: Approximate time, soft deadline

**Fixed Duration**:
A planned duration that ends at a clock time; lateness is measured against it.
_Avoid_: Exact duration, hard deadline

**Completion Criterion**:
The condition a cook checks to decide an estimated action is done, such as "until the flesh flakes and the centre is just done".
_Avoid_: Doneness test, end condition

**Check Doneness**:
The execution state of an estimated action that has passed its planned end and is still unchecked; the interface asks the cook to test the criterion instead of counting time.
_Avoid_: Overdue, timer expired

**Resource**:
Something that performs or hosts actions, such as the cook, an oven, a burner, or a mixing bowl.
_Avoid_: Equipment, tool

**Capacity**:
The number of units of a resource available at the same time.
_Avoid_: Limit, slot

**Serve Time**:
The moment a meal is intended to be ready to eat.
_Avoid_: Deadline, target time

**Plan**:
The timed arrangement of a meal's actions, ending at the serve time.
_Avoid_: Schedule, timetable

**Execution**:
The act of following a plan while cooking.
_Avoid_: Run, session

**Portion**:
One serving of a recipe or meal; a recipe's quantities are written for a fixed number of portions.
_Avoid_: Unit, share

**Infeasible Plan**:
A plan whose required start lies in the past, so the meal cannot be ready at the requested serve time.
_Avoid_: Invalid plan, late plan
