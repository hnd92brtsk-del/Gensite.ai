# Gensite.ai User Guide

This file is the main user-facing operating guide for Gensite.ai.

Rule for future updates:
- If the visible UI, page structure, button flow, statuses, approval logic, rerun flow, artifacts flow, or settings flow changes, this file must be updated in the same change.
- If a change is purely internal and does not affect the user flow, this file may stay unchanged.

---

## Purpose / Назначение

### RU

`instruct4user.md` нужен для обычного пользователя, который работает с Gensite.ai через интерфейс приложения, а не через код.

Этот документ объясняет:
- как запустить приложение;
- куда нажимать;
- где смотреть результат;
- как контролировать pipeline;
- как понимать статусы;
- как работать с approval, artifacts, agents и settings;
- что делать, если результат отличается от ожидаемого.

`README.md` остается технической инструкцией для разработчика.
`instruct4user.md` является рабочей инструкцией для пользователя и оператора.

### EN

`instruct4user.md` is intended for a regular user who operates Gensite.ai through the application UI, not through the codebase.

This document explains:
- how to launch the application;
- where to click;
- where to inspect results;
- how to control the pipeline;
- how to read statuses;
- how to work with approvals, artifacts, agents, and settings;
- what to do if the result is different from what you expect.

`README.md` remains the technical developer entrypoint.
`instruct4user.md` is the operational guide for the user and operator.

---

## Quick Start / Быстрый старт

### RU

Если приложение еще не запущено, откройте 2 окна PowerShell.

1. Запустите backend:

```powershell
cd d:\dev\prj\Gensite.ai\backend
.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

2. Запустите frontend:

```powershell
cd d:\dev\prj\Gensite.ai\frontend
npm run dev
```

3. Откройте в браузере:
- Frontend UI: `http://localhost:5173`
- API docs: `http://localhost:8000/docs`

Если у вас уже занят порт, можно запускать на других портах.

Пример:

Backend:

```powershell
cd d:\dev\prj\Gensite.ai\backend
.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 0.0.0.0 --port 8010
```

Frontend:

```powershell
cd d:\dev\prj\Gensite.ai\frontend
$env:VITE_API_BASE_URL="http://localhost:8010/api"
npm run dev -- --port 5180
```

После запуска:
- вы должны увидеть Dashboard;
- в системе должен быть доступен sample project;
- можно сразу создать новый run и прогнать mock pipeline.

### EN

If the application is not running yet, open 2 PowerShell windows.

1. Start the backend:

```powershell
cd d:\dev\prj\Gensite.ai\backend
.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

2. Start the frontend:

```powershell
cd d:\dev\prj\Gensite.ai\frontend
npm run dev
```

3. Open in the browser:
- Frontend UI: `http://localhost:5173`
- API docs: `http://localhost:8000/docs`

If the port is already in use, you can run the app on different ports.

Example:

Backend:

```powershell
cd d:\dev\prj\Gensite.ai\backend
.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 0.0.0.0 --port 8010
```

Frontend:

```powershell
cd d:\dev\prj\Gensite.ai\frontend
$env:VITE_API_BASE_URL="http://localhost:8010/api"
npm run dev -- --port 5180
```

After launch:
- you should see the Dashboard;
- a sample project should already exist;
- you can immediately create a new run and execute the mock pipeline.

---

## User Scenarios / Пользовательские сценарии

### Scenario 1. Open Dashboard and understand the interface / Сценарий 1. Открыть Dashboard и понять интерфейс

#### RU

Цель:
- понять, где находятся основные разделы приложения;
- увидеть список проектов и последних run;
- быстро перейти к созданию проекта или нового run.

Где начать:
- откройте `http://localhost:5173`.

Куда смотреть:
- слева находится sidebar navigation;
- сверху находится top bar;
- в центре Dashboard с блоками `Projects`, `Quick Create Project`, `Recent Runs`, `Quick Start Run`.

Что нажимать:
- `Projects` в левом меню возвращает на главный экран;
- карточка проекта `Open` открывает детали проекта;
- карточка run `Open Run` открывает экран конкретного run;
- форма `Quick Create Project` создает новый проект;
- форма `Quick Start Run` создает новый run.

Что должно произойти:
- на экране должен быть минимум 1 sample project;
- если run уже создавались, они должны быть видны в блоке `Recent Runs`.

Как понять, что все нормально:
- страница загружается без ошибок;
- формы доступны для ввода;
- в top bar отображается `Projects Dashboard`.

Если результат не совпал:
- если экран пустой, проверьте backend;
- если нет sample project, проверьте, что backend стартовал и выполнил auto-seed;
- если формы не создают сущности, проверьте console/network и backend terminal.

#### EN

Goal:
- understand where the main application areas are;
- see the list of projects and recent runs;
- quickly create a project or a new run.

Where to start:
- open `http://localhost:5173`.

Where to look:
- the sidebar navigation is on the left;
- the top bar is at the top;
- the center contains the Dashboard with `Projects`, `Quick Create Project`, `Recent Runs`, and `Quick Start Run`.

What to click:
- `Projects` in the left menu returns to the main screen;
- the `Open` button on a project card opens project details;
- the `Open Run` button on a run card opens a specific run;
- the `Quick Create Project` form creates a new project;
- the `Quick Start Run` form creates a new run.

What should happen:
- at least 1 sample project should be visible;
- if runs already exist, they should appear in `Recent Runs`.

How to confirm it is working:
- the page loads without errors;
- the forms are interactive;
- the top bar shows `Projects Dashboard`.

If the result is different:
- if the screen is empty, check the backend;
- if there is no sample project, make sure backend startup and auto-seed completed;
- if forms do not create anything, inspect browser console/network and the backend terminal.

---

### Scenario 2. Create a project / Сценарий 2. Создать проект

#### RU

Цель:
- создать новый project, который будет контейнером для будущих run.

Где начать:
- на Dashboard.

Куда нажимать:
- в блоке `Quick Create Project`.

Что заполнять:
- `Project name` — обязательное имя проекта;
- `Description` — краткое описание;
- `Repo path (optional)` — путь к репозиторию, если нужен;
- `Default output folder` — базовая папка для результатов.

Действие:
- нажмите `Create Project`.

Что должно произойти:
- проект появится в блоке `Projects`;
- его можно будет открыть кнопкой `Open`.

Как понять, что все нормально:
- новая карточка проекта появилась на Dashboard;
- при открытии проекта видны его поля и список run.

Если результат не совпал:
- если карточка не появилась, обновите Dashboard;
- если поля пустые или проект не открывается, проверьте backend logs.

#### EN

Goal:
- create a new project that will act as a container for future runs.

Where to start:
- on the Dashboard.

Where to click:
- use the `Quick Create Project` panel.

What to fill:
- `Project name` — required project name;
- `Description` — short description;
- `Repo path (optional)` — repository path if needed;
- `Default output folder` — base output folder.

Action:
- click `Create Project`.

What should happen:
- the project appears in the `Projects` section;
- you can open it using `Open`.

How to confirm it is working:
- a new project card is visible on the Dashboard;
- when you open it, its fields and run list are visible.

If the result is different:
- if the card does not appear, refresh the Dashboard;
- if fields are empty or the project does not open, inspect backend logs.

---

### Scenario 3. Create a run / Сценарий 3. Создать run

#### RU

Цель:
- создать новый run для выбранного project.

Где начать:
- на Dashboard в блоке `Quick Start Run`;
- или на странице конкретного project в блоке `Start New Run`.

Что заполнять:
- `Project` — проект, в рамках которого запускается run;
- `Run title` — название run;
- `High-level task` — основная задача;
- `References` — справочные материалы;
- `Constraints` — ограничения;
- `Notes` — дополнительные заметки.

Действие:
- нажмите `Create Run`.

Что должно произойти:
- откроется экран `Run Detail`;
- для run будет создан pipeline из 5 стадий:
  - Research
  - UX
  - Design
  - Code
  - QA

Как понять, что все нормально:
- вы автоматически перешли на экран конкретного run;
- на экране есть pipeline cards;
- в top bar указан текущий run.

Если результат не совпал:
- если переход не произошел, проверьте, создался ли run в `Recent Runs`;
- если pipeline пустой, проверьте backend.

#### EN

Goal:
- create a new run for the selected project.

Where to start:
- on the Dashboard in `Quick Start Run`;
- or on a specific project page in `Start New Run`.

What to fill:
- `Project` — the project the run belongs to;
- `Run title` — run name;
- `High-level task` — main task;
- `References` — reference materials;
- `Constraints` — constraints;
- `Notes` — additional notes.

Action:
- click `Create Run`.

What should happen:
- the `Run Detail` page opens;
- a 5-stage pipeline is created for the run:
  - Research
  - UX
  - Design
  - Code
  - QA

How to confirm it is working:
- you are automatically redirected to the run page;
- the screen shows pipeline cards;
- the top bar identifies the current run.

If the result is different:
- if redirect did not happen, check whether the run appears under `Recent Runs`;
- if the pipeline is empty, inspect the backend.

---

### Scenario 4. Start the pipeline / Сценарий 4. Запустить pipeline

#### RU

Цель:
- перевести run из состояния подготовки в активное выполнение.

Где начать:
- на странице `Run Detail`.

Куда нажимать:
- в top bar нажмите `Start`.

Что должно произойти:
- run перейдет в статус `running`;
- первая стадия `Research` начнет выполняться;
- затем pipeline продолжит движение по стадиям автоматически, пока не встретит stage с approval.

Как понять, что все нормально:
- у run появляется статус `running`;
- на карточках стадий меняются статусы;
- появляются summary, timestamps и artifact count;
- в блоке `Run Events` появляются новые записи.

Если результат не совпал:
- если `Start` неактивна, убедитесь, что run еще не был завершен или отменен;
- если статус не меняется, проверьте backend terminal;
- если события не появляются, проверьте соединение frontend -> backend.

#### EN

Goal:
- move the run from preparation into active execution.

Where to start:
- on the `Run Detail` page.

What to click:
- click `Start` in the top bar.

What should happen:
- the run changes to `running`;
- the first stage `Research` starts;
- then the pipeline continues automatically until it reaches a stage that requires approval.

How to confirm it is working:
- the run shows `running`;
- stage card statuses change;
- summaries, timestamps, and artifact counts appear;
- new records appear in `Run Events`.

If the result is different:
- if `Start` is disabled, make sure the run is not already completed or canceled;
- if the status does not change, inspect the backend terminal;
- if no events appear, check frontend -> backend connectivity.

---

### Scenario 5. Wait for approval and approve or reject / Сценарий 5. Дождаться approval и выполнить approve или reject

#### RU

Цель:
- вручную контролировать stage, который требует подтверждения пользователя.

Текущее поведение MVP:
- стадия `Design` обычно требует approval.

Где начать:
- на странице `Run Detail`.

Куда смотреть:
- на pipeline cards;
- на правую inspector panel после выбора stage.

Что должно произойти:
- стадия `Design` перейдет в статус `waiting_for_approval`;
- run также будет ждать дальнейшего решения пользователя;
- следующие стадии автоматически не продолжатся.

Что нажимать:
- кликните по stage card `Design`, если она еще не выбрана;
- в `Stage Inspector` нажмите:
  - `Approve`, если хотите продолжить pipeline;
  - `Reject`, если хотите оставить stage заблокированным.

Что означает `Approve`:
- stage переходит в `completed`;
- pipeline продолжает следующие стадии.

Что означает `Reject`:
- stage остается заблокированной для продолжения;
- это полезно, если результат вас не устраивает и нужно отдельно разобраться.

Как понять, что все нормально:
- после `Approve` следующие стадии начинают двигаться дальше;
- после `Reject` pipeline не идет вперед;
- в `Run Events` фиксируется решение пользователя.

Если результат не совпал:
- если `Approve` или `Reject` неактивны, убедитесь, что stage реально находится в `waiting_for_approval`;
- если после `Approve` pipeline не продолжился, подождите авто-обновление и проверьте backend;
- если непонятно, какой stage выбран, еще раз нажмите по нужной карточке stage.

#### EN

Goal:
- manually control a stage that requires user approval.

Current MVP behavior:
- the `Design` stage usually requires approval.

Where to start:
- on the `Run Detail` page.

Where to look:
- at the pipeline cards;
- at the right-side inspector after selecting the stage.

What should happen:
- the `Design` stage changes to `waiting_for_approval`;
- the run also waits for a user decision;
- later stages do not continue automatically.

What to click:
- click the `Design` stage card if it is not selected yet;
- in `Stage Inspector`, click:
  - `Approve` if you want the pipeline to continue;
  - `Reject` if you want to keep the stage blocked.

What `Approve` means:
- the stage changes to `completed`;
- the pipeline continues with the next stages.

What `Reject` means:
- the stage remains blocked from further continuation;
- this is useful if you are not satisfied with the result and want to investigate.

How to confirm it is working:
- after `Approve`, later stages begin to progress;
- after `Reject`, the pipeline does not move forward;
- `Run Events` records the user decision.

If the result is different:
- if `Approve` or `Reject` is disabled, make sure the stage is really in `waiting_for_approval`;
- if the pipeline does not continue after `Approve`, wait for auto-refresh and inspect the backend;
- if it is unclear which stage is selected, click the required stage card again.

---

### Scenario 6. Inspect stage output / Сценарий 6. Посмотреть output стадии

#### RU

Цель:
- понять, что сгенерировала конкретная стадия и на чем основан результат.

Где начать:
- на странице `Run Detail`.

Что делать:
- нажмите на нужную stage card;
- в `Stage Inspector` изучите:
  - `status`;
  - `output summary`;
  - `Agent`;
  - `Provider / Model`;
  - `Timing`;
  - `Output Artifacts`;
  - `Input Artifacts`;
  - `Raw Response`.

Куда смотреть для разных задач:
- если нужен краткий смысл результата: `output summary`;
- если нужен полный текст ответа stage: `Raw Response`;
- если нужно понять, какие материалы stage использовала: `Input Artifacts`;
- если нужно увидеть созданные файлы stage: `Output Artifacts`.

Как понять, что все нормально:
- после выбора stage справа отображаются именно ее данные;
- summary и raw response не пустые у завершенных stage;
- у завершенных stage обычно есть artifacts.

Если результат не совпал:
- если справа ничего не поменялось, повторно выберите stage;
- если у completed stage нет данных, проверьте backend events и artifacts.

#### EN

Goal:
- understand what a specific stage generated and what the result is based on.

Where to start:
- on the `Run Detail` page.

What to do:
- click the required stage card;
- in `Stage Inspector`, inspect:
  - `status`;
  - `output summary`;
  - `Agent`;
  - `Provider / Model`;
  - `Timing`;
  - `Output Artifacts`;
  - `Input Artifacts`;
  - `Raw Response`.

Where to look for different needs:
- if you need the short meaning of the result: `output summary`;
- if you need the full stage response: `Raw Response`;
- if you need to understand which materials the stage used: `Input Artifacts`;
- if you need to see files created by the stage: `Output Artifacts`.

How to confirm it is working:
- after selecting a stage, the right panel shows that stage's data;
- completed stages should usually have non-empty summary and raw response;
- completed stages usually have artifacts.

If the result is different:
- if nothing changes on the right, select the stage again;
- if a completed stage has no data, inspect backend events and artifacts.

---

### Scenario 7. Open artifacts / Сценарий 7. Открыть artifacts

#### RU

Цель:
- открыть и прочитать сохраненные результаты pipeline.

Где начать:
- через левое меню `Artifacts`.

Что делать:
- в блоке `Artifact Browser` выберите фильтры:
  - `All projects` или конкретный project;
  - `All runs` или конкретный run;
  - `All kinds` или нужный тип.
- в списке ниже выберите artifact.

Что должно произойти:
- справа в `Artifact Viewer` откроется содержимое выбранного artifact;
- markdown должен отображаться как читаемый документ;
- json и plain text должны отображаться как текст.

Как понять, что все нормально:
- после выбора artifact справа меняется viewer;
- фильтры сужают список;
- у artifact видны title и kind.

Если результат не совпал:
- если список пустой, убедитесь, что pipeline уже запускался;
- если viewer пустой, выберите artifact повторно;
- если нужного artifact нет, вернитесь в run и убедитесь, что stage завершилась.

#### EN

Goal:
- open and read the stored pipeline outputs.

Where to start:
- use `Artifacts` in the left menu.

What to do:
- in `Artifact Browser`, choose filters:
  - `All projects` or a specific project;
  - `All runs` or a specific run;
  - `All kinds` or a specific type.
- then select an artifact in the list below.

What should happen:
- the selected artifact content opens on the right in `Artifact Viewer`;
- markdown should render as a readable document;
- json and plain text should render as text.

How to confirm it is working:
- after selecting an artifact, the viewer changes on the right;
- filters narrow the list;
- each artifact shows a title and kind.

If the result is different:
- if the list is empty, make sure the pipeline has already been run;
- if the viewer is empty, select the artifact again;
- if the expected artifact is missing, go back to the run and confirm that the stage completed.

---

### Scenario 8. Rerun a stage / Сценарий 8. Перезапустить stage

#### RU

Цель:
- заново выполнить выбранную стадию и сбросить зависящие от нее будущие стадии.

Где начать:
- на странице `Run Detail`.

Что делать:
- выберите нужную stage;
- в `Stage Inspector` нажмите `Rerun`.

Что должно произойти:
- выбранная stage будет сброшена;
- downstream stages после нее тоже будут сброшены;
- pipeline снова начнет выполнение с этой точки.

Что важно понимать:
- rerun нужен, когда вы хотите пересобрать результат заново;
- rerun может изменить artifacts и logs для последующих стадий.

Как понять, что все нормально:
- статусы выбранной и будущих stage изменятся;
- в `Run Events` появится запись про rerun;
- artifacts начнут создаваться заново.

Если результат не совпал:
- если вы не видите изменения, дождитесь авто-обновления;
- если rerun не приводит к новому прогону, проверьте статус run и backend.

#### EN

Goal:
- re-execute the selected stage and reset the dependent future stages.

Where to start:
- on the `Run Detail` page.

What to do:
- select the required stage;
- click `Rerun` in `Stage Inspector`.

What should happen:
- the selected stage is reset;
- downstream stages after it are also reset;
- the pipeline starts again from that point.

What is important to understand:
- rerun is used when you want to rebuild the result from a specific point;
- rerun may change artifacts and logs for later stages.

How to confirm it is working:
- statuses of the selected and later stages change;
- `Run Events` receives a rerun record;
- artifacts begin to be generated again.

If the result is different:
- if you do not see changes immediately, wait for auto-refresh;
- if rerun does not start a new pass, inspect the run status and backend.

---

### Scenario 9. Work with Agents page / Сценарий 9. Работа со страницей Agents

#### RU

Цель:
- посмотреть, какие агенты настроены в системе;
- при необходимости изменить их role, provider, model и prompt.

Где начать:
- в левом меню нажмите `Agents`.

Что находится на странице:
- слева таблица `Configured Agents`;
- справа `Agent Editor`.

Что делать:
- в таблице выберите нужного agent;
- справа отредактируйте:
  - name;
  - role;
  - provider_name;
  - model_name;
  - system_prompt;
  - requires approval.
- нажмите `Save Agent`.

Что должно произойти:
- изменения сохранятся;
- агент останется доступным для pipeline.

Как понять, что все нормально:
- после сохранения данные не откатываются;
- обновленный agent отображается в списке;
- новые run используют обновленные настройки agent.

Если результат не совпал:
- если данные не сохраняются, проверьте backend;
- если вы не уверены, какой agent отвечает за стадию, откройте нужный run и посмотрите `Agent` в stage inspector.

#### EN

Goal:
- inspect which agents are configured in the system;
- change role, provider, model, and prompt if needed.

Where to start:
- click `Agents` in the left menu.

What is on the page:
- `Configured Agents` table on the left;
- `Agent Editor` on the right.

What to do:
- select the required agent in the table;
- edit on the right:
  - name;
  - role;
  - provider_name;
  - model_name;
  - system_prompt;
  - requires approval.
- click `Save Agent`.

What should happen:
- changes are saved;
- the agent remains available for the pipeline.

How to confirm it is working:
- after save, the data does not revert;
- the updated agent appears in the list;
- new runs use the updated agent configuration.

If the result is different:
- if changes do not save, inspect the backend;
- if you are unsure which agent is mapped to a stage, open a run and inspect `Agent` in the stage inspector.

---

### Scenario 10. Work with Settings page / Сценарий 10. Работа со страницей Settings

#### RU

Цель:
- управлять глобальными настройками приложения.

Где начать:
- в левом меню нажмите `Settings`.

Что можно менять:
- `Artifact root`;
- `Default output folder`;
- `Local OpenAI compatible base URL`;
- API keys для OpenAI, Anthropic, Gemini;
- `Enable mock mode for safe, local-first orchestration demos`.

Что важно:
- для текущего MVP нормальный режим по умолчанию — `mock mode = enabled`;
- без реальных API key приложение все равно может работать в mock-first режиме.

Что делать:
- измените нужные поля;
- нажмите `Save Settings`.

Что должно произойти:
- значения сохраняются;
- система использует новые глобальные настройки для следующих действий.

Как понять, что все нормально:
- после сохранения поля остаются в новом состоянии;
- artifacts продолжают сохраняться;
- приложение не теряет работоспособность.

Если результат не совпал:
- если после изменения путей artifacts перестали появляться, проверьте корректность путей;
- если вы отключили mock mode без готового provider setup, pipeline может вести себя не так, как ожидалось.

#### EN

Goal:
- manage global application settings.

Where to start:
- click `Settings` in the left menu.

What you can change:
- `Artifact root`;
- `Default output folder`;
- `Local OpenAI compatible base URL`;
- API keys for OpenAI, Anthropic, Gemini;
- `Enable mock mode for safe, local-first orchestration demos`.

What is important:
- for the current MVP, the normal default mode is `mock mode = enabled`;
- even without real API keys, the app can still work in mock-first mode.

What to do:
- change the required fields;
- click `Save Settings`.

What should happen:
- values are saved;
- the system uses the new global settings for future actions.

How to confirm it is working:
- after save, fields keep the new values;
- artifacts continue to be saved;
- the application remains functional.

If the result is different:
- if artifacts stop appearing after path changes, validate the paths;
- if you disable mock mode without a ready provider setup, pipeline behavior may no longer match expectations.

---

## Control Points / Что контролировать

### RU

Во время работы оператор должен регулярно проверять:
- текущий статус run в top bar;
- статус каждой стадии в pipeline cards;
- выбран ли нужный stage;
- есть ли `output summary`;
- появились ли `Output Artifacts`;
- есть ли события в `Run Events`;
- не заблокирован ли pipeline на `waiting_for_approval`.

Практический порядок контроля:
1. Смотрите на статус run сверху.
2. Затем смотрите на цвет и статус badges у stage cards.
3. Затем выбирайте stage и проверяйте inspector.
4. Затем открывайте artifacts, если нужен подробный результат.
5. Затем проверяйте events/logs, если поведение кажется странным.

### EN

During operation, the operator should regularly check:
- the current run status in the top bar;
- the status of each stage in the pipeline cards;
- whether the correct stage is selected;
- whether `output summary` exists;
- whether `Output Artifacts` have appeared;
- whether `Run Events` contains activity;
- whether the pipeline is blocked at `waiting_for_approval`.

Recommended control order:
1. Check the run status at the top.
2. Check the colors and status badges of stage cards.
3. Select the stage and inspect the right panel.
4. Open artifacts if you need the detailed result.
5. Review events/logs if behavior looks unusual.

---

## Where to look / Куда смотреть

### RU

Если вы хотите понять:

- какой сейчас project:
  - смотрите top bar и project cards;
- какой сейчас run:
  - смотрите top bar и run title;
- какой stage выбран:
  - смотрите выделенную stage card и содержимое `Stage Inspector`;
- что именно вернула stage:
  - смотрите `Raw Response`;
- какой короткий результат stage:
  - смотрите `output summary`;
- какие файлы stage создала:
  - смотрите `Output Artifacts`;
- какие входные материалы использовались:
  - смотрите `Input Artifacts`;
- что происходило по времени:
  - смотрите `Run Events`;
- где лежат сохраненные результаты:
  - смотрите `Artifacts` page и при необходимости filesystem путь из settings.

### EN

If you want to understand:

- which project is currently active:
  - inspect the top bar and project cards;
- which run is active:
  - inspect the top bar and run title;
- which stage is selected:
  - inspect the highlighted stage card and the `Stage Inspector`;
- what exactly the stage returned:
  - inspect `Raw Response`;
- what the short stage result is:
  - inspect `output summary`;
- which files the stage created:
  - inspect `Output Artifacts`;
- which input materials were used:
  - inspect `Input Artifacts`;
- what happened over time:
  - inspect `Run Events`;
- where stored outputs live:
  - inspect the `Artifacts` page and, if needed, the filesystem path from settings.

---

## Common Statuses / Статусы и что они значат

### RU

Основные статусы:

- `pending`
  - stage или run созданы, но еще не выполняются;
- `running`
  - сейчас идет выполнение;
- `waiting_for_approval`
  - stage завершила вычисление, но ждет решения пользователя;
- `completed`
  - stage или run завершены успешно;
- `failed`
  - произошла ошибка или stage была помечена как failed;
- `skipped`
  - stage была пропущена;
- `paused`
  - run временно остановлен;
- `canceled`
  - run отменен.

Практический смысл:
- если вы видите `running`, просто наблюдайте;
- если вы видите `waiting_for_approval`, нужно действие пользователя;
- если вы видите `failed`, нужно смотреть events и backend;
- если вы видите `completed`, можно анализировать artifacts.

### EN

Main statuses:

- `pending`
  - the stage or run exists but has not started yet;
- `running`
  - execution is currently in progress;
- `waiting_for_approval`
  - the stage finished its generation but is waiting for a user decision;
- `completed`
  - the stage or run finished successfully;
- `failed`
  - an error occurred or the stage was marked as failed;
- `skipped`
  - the stage was skipped;
- `paused`
  - the run is temporarily paused;
- `canceled`
  - the run was canceled.

Practical meaning:
- if you see `running`, keep monitoring;
- if you see `waiting_for_approval`, user action is required;
- if you see `failed`, inspect events and the backend;
- if you see `completed`, you can analyze artifacts.

---

## Troubleshooting / Если что-то пошло не так

### RU

Если UI не открывается:
- проверьте, что frontend действительно запущен;
- проверьте адрес и порт;
- проверьте terminal frontend на ошибки.

Если страницы открываются, но данных нет:
- проверьте, что backend запущен;
- откройте `http://localhost:8000/docs` или ваш текущий backend port;
- проверьте backend terminal.

Если нет sample project:
- backend мог не выполнить seed;
- перезапустите backend и проверьте его лог.

Если run не стартует:
- проверьте, активна ли кнопка `Start`;
- проверьте, не находится ли run уже в `completed` или `canceled`;
- проверьте backend logs.

Если pipeline остановился:
- возможно, stage находится в `waiting_for_approval`;
- откройте run, выберите текущую stage и проверьте inspector.

Если approval не срабатывает:
- убедитесь, что вы выбрали нужную stage;
- убедитесь, что status действительно `waiting_for_approval`;
- проверьте `Run Events` и backend terminal.

Если artifacts не видны:
- убедитесь, что stage уже завершилась;
- откройте страницу `Artifacts`;
- проверьте фильтры project / run / kind;
- проверьте, не изменяли ли вы `Artifact root` на неверный путь.

Если вы запускаете Gensite рядом с другим локальным приложением:
- используйте отдельные порты для backend и frontend;
- для frontend явно задавайте `$env:VITE_API_BASE_URL`.

### EN

If the UI does not open:
- make sure the frontend is actually running;
- check the address and port;
- inspect the frontend terminal for errors.

If pages open but no data is visible:
- make sure the backend is running;
- open `http://localhost:8000/docs` or your current backend port;
- inspect the backend terminal.

If there is no sample project:
- backend seeding may not have completed;
- restart the backend and inspect its log.

If a run does not start:
- check whether `Start` is active;
- check whether the run is already `completed` or `canceled`;
- inspect backend logs.

If the pipeline stopped:
- the stage may be in `waiting_for_approval`;
- open the run, select the current stage, and inspect the panel.

If approval does not work:
- make sure you selected the correct stage;
- make sure the status is actually `waiting_for_approval`;
- inspect `Run Events` and the backend terminal.

If artifacts are not visible:
- make sure the stage has already completed;
- open the `Artifacts` page;
- verify the project / run / kind filters;
- check whether `Artifact root` was changed to an invalid path.

If you run Gensite alongside another local application:
- use separate ports for backend and frontend;
- explicitly set `$env:VITE_API_BASE_URL` for the frontend.

---

## Glossary / Термины

### RU

- `Project`
  - контейнер верхнего уровня для работы;
- `Run`
  - отдельный прогон pipeline внутри project;
- `Stage`
  - отдельный этап pipeline, например Research или QA;
- `Agent`
  - настроенная сущность, которая отвечает за stage;
- `Artifact`
  - сохраненный результат stage, например markdown, text, json или code file;
- `Approval`
  - ручное подтверждение stage пользователем;
- `Pipeline`
  - последовательность стадий от Research до QA;
- `Mock mode`
  - безопасный режим, в котором система работает без реальных API key.

### EN

- `Project`
  - the top-level working container;
- `Run`
  - one pipeline execution inside a project;
- `Stage`
  - one pipeline step, for example Research or QA;
- `Agent`
  - a configured entity assigned to a stage;
- `Artifact`
  - a stored stage result, for example markdown, text, json, or a code file;
- `Approval`
  - manual confirmation of a stage by the user;
- `Pipeline`
  - the sequence of stages from Research to QA;
- `Mock mode`
  - a safe mode where the system works without real API keys.

---

## Current MVP Limits / Текущие ограничения MVP

### RU

Сейчас важно учитывать:
- по умолчанию используется mock-first подход;
- реальные provider integrations архитектурно предусмотрены, но не являются обязательной частью текущего пользовательского потока;
- приложение запускается локально без Docker;
- при конфликте портов нужно запускать frontend/backend на других портах вручную;
- в системе есть seeded sample project и стартовые agents;
- первая версия ориентирована на демонстрацию orchestration UX и stage lifecycle.

### EN

Important current constraints:
- the application uses a mock-first approach by default;
- real provider integrations are architecturally supported, but are not required for the current user flow;
- the app runs locally without Docker;
- in case of port conflicts, frontend and backend should be started manually on different ports;
- the system includes a seeded sample project and default agents;
- the first version focuses on orchestration UX and stage lifecycle demonstration.

---

## Change Log for Users / Что изменилось для пользователя

### RU

Initial version:
- добавлена постоянная пользовательская инструкция;
- описаны реальные страницы текущего UI;
- описаны основные сценарии от запуска приложения до rerun и artifacts;
- зафиксированы правила будущего обновления этого документа.

### EN

Initial version:
- added a permanent user-facing instruction file;
- documented the real pages of the current UI;
- documented the main scenarios from app launch to rerun and artifacts;
- defined the future update rule for this document.
