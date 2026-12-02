# malagueta — Project Overview

## Purpose

malagueta is an open-source meal orchestration platform that transforms individual recipes into optimized, executable cooking plans.

It helps people combine recipes, adapt quantities, validate kitchen resources, and coordinate the preparation of complete meals.

## Core Concepts

### Recipes

Individual cooking instructions containing ingredients, quantities, preparation steps, and relevant timing information.

Recipes are the building blocks of a meal.

### Meals

Collections of recipes intended to be prepared together.

A meal brings multiple recipes into a single planning context.

### Resources

Kitchen resources required to prepare recipes, including:

- Cookware and utensils.
- Appliances and equipment.
- Other required kitchen resources.

Resource requirements help determine whether a meal can be prepared with the available equipment.

### Planning

The orchestration layer that transforms a collection of recipes into a coordinated cooking plan.

Its responsibilities include:

- Adapting ingredient quantities to the desired portions or total food weight.
- Identifying required ingredients and kitchen resources.
- Resolving preparation dependencies.
- Coordinating preparation times and parallel tasks.
- Generating an optimized cooking schedule.

### Execution

The final actionable cooking plan.

It presents preparation tasks in an ordered sequence, accounting for dependencies, timing, and available resources.

## Main Workflow

1. Select validated recipes.
2. Combine them into a meal.
3. Define the desired portions or total food weight.
4. Calculate the required ingredient quantities.
5. Validate ingredients and kitchen resources.
6. Generate an optimized cooking schedule.
7. Follow the resulting plan to prepare the meal.

## Architectural Direction

malagueta will initially follow Next.js conventions rather than imposing an additional architectural pattern.

Separation of Concerns is a fundamental design principle. User interface, business logic, data access, and validation should have clearly defined responsibilities.

The meal orchestration domain should remain understandable independently of its presentation layer.

## Project Scope

Malagueta focuses on recipe composition, quantity adaptation, kitchen resource validation, and cooking orchestration.

Its primary audience is individuals who want to adapt their recipes and coordinate meals for different occasions and numbers of people.
