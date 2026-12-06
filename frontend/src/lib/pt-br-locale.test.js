import { describe, expect, test } from 'vitest'
import { createHash } from 'node:crypto'
import pt from '../locales/pt.js'
import ptBR, { PT_BR_OVERRIDES } from '../locales/pt-BR.js'
import personal from './personal/en.js'
import { DATE_LOCALES, LANGS } from './i18n-core.js'

const placeholders = value => [...String(value).matchAll(/\{\d+\}/g)].map(match => match[0]).sort()
const byCodeUnit = ([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)

describe('Brazilian Portuguese locale', () => {
  test('is a separately selectable locale with Brazilian date formatting', () => {
    expect(LANGS.pt).toBe('Português (Portugal)')
    expect(LANGS['pt-BR']).toBe('Português (Brasil)')
    expect(DATE_LOCALES['pt-BR']).toBe('pt-BR')
  })

  test('matches the source key set and preserves interpolation placeholders', () => {
    expect(Object.keys(ptBR).sort()).toEqual([...Object.keys(pt), 'Retry', 'RITM INTELLIGENCE', 'RITM · FREE AI', 'FOUNDATION', '1Y', '1M', '3M', 'Custom color', 'Choose color', 'Nutrition reminders', 'Meal reminders', 'View meal quantities', 'Water reminder', 'Cumulative water goal by {0}: {1} ml', 'Check Android notification permission', 'Estimated daily water goal', 'Adjust the estimate for your routine. The reminders are cumulative goals.', 'Water per kg (ml)', 'Bedtime', 'Last reminder before bed', 'Log your weight on Home to calculate a water goal.', 'BMI', 'Height', 'Height (cm)', 'Set height', 'Enter your height to calculate your BMI.', 'Save height', 'Remove height', 'Enter a valid height (80–250 cm)', 'Height saved: {0} cm', 'Height removed', 'Underweight', 'Normal weight', 'Overweight', 'Obesity I', 'Obesity II', 'Obesity III', 'Healthy range: {0} – {1} {2}', 'My profile', 'Your body metrics, weight and BMI', 'Personal info', 'Name', 'Age', '{0} years', 'Body', 'Enter a valid age (10–120)', 'Profile saved', 'Log your weight and height to calculate your BMI.', 'Create a routine', 'Profile', 'Open profile', 'Edit weight', 'Set weight', 'Edit body weight', 'Fill in your height in Personal info to calculate your BMI.', 'Tap to add your info', 'Weight history', 'Scheduled calendar', 'Free routine', 'Start today’s workout', 'Today ({0}) is a rest day in your plan.', 'Edit weekly plan', 'Other scheduled days', 'No days scheduled in your weekly plan yet.', 'Pick any saved routine, regardless of the day of the week.', 'Register new weight', 'Register new weight?', 'You changed your weight from {0} to {1}. Keep the previous weight in history and register this as a new weigh-in?', 'Yes, register new weight', 'No, just fix current weight', 'Goal progress', 'Start weight', 'Lost so far', 'Gained so far', 'Remaining', 'Lose weight', 'Gain weight', 'Replay tutorial', 'Set up your profile', 'Fill in your basic info so RITM can calculate your BMI and track your goal.', 'Current weight ({0})', 'What is your goal?', 'Start quick tour', 'Skip tutorial', 'Get started', 'Home & today’s workout', 'Here at the top you see today’s scheduled workout and the main highlights of your day.', 'Your profile summary', 'Your weight, BMI and goal stay visible right here. Tap this card anytime to open your full profile.', 'Tap Start whenever you are ready to train. You can follow your Scheduled calendar (auto-detected weekday) or pick a Free routine.', 'Weekly plan', 'Create your routines (like Chest, Legs, Cardio) and organize which ones you do on each day of the week.', 'Stats & progress', 'Track your strength evolution, workout history and muscle balance map over time.', 'Exercises library', 'Browse standalone exercises with animations and instructions whenever you want to check form or build routines.', 'Profile, BMI & goal', 'Your personal info, goal (lose or gain weight), weight history, BMI meter and goal progress all live here.', 'Body fat', 'Body fat % (optional — for FFMI)', 'Enter a valid body fat % (3–65%)', 'What is BMI?', 'What is FFMI?', 'Mass gain mode', 'Standard BMI only uses height and weight and cannot separate muscle from fat. Because your goal is to gain weight, obesity labels are hidden so muscle gain is not treated as negative. Use FFMI below to track muscle mass.', 'BMI (Body Mass Index) relates your weight to your height (weight ÷ height²). It is a general WHO reference, though it does not distinguish muscle mass from body fat.', 'BMI does not separate muscle from fat — track your progress with your weight goal and FFMI below.', 'FFMI', 'FFMI (Fat-Free Mass Index) is the “muscle BMI”. It subtracts your body fat percentage to measure lean muscle mass relative to your height — ideal for strength training.', 'fat', 'Below average', 'Average / Base', 'Athletic', 'Very muscular', 'Advanced / Elite', 'Lean mass: {0} {1}', 'Add your body fat % (optional) in Personal info to calculate your lean mass and FFMI.', 'Save routine', 'Routine saved', 'Add at least one exercise before saving.', 'PDF', 'My plan', 'New plan', 'Imported plan', 'invalid plan code', 'this browser cannot decode compressed plan codes', 'Enter a plan name', 'Plan created: {0}', 'New training plan', 'Create a separate weekly plan without losing your current routines.', 'e.g. Arthur’s plan', 'Create plan', 'Rename plan', 'Plan renamed', 'Training plans', 'Switch between your plans anytime without losing your routines.', 'Switched to “{0}”', 'Delete plan?', 'Plan deleted', 'Paste a plan code first', 'Paste a friend’s code', 'Paste the RITM code sent by your friend (works 100% offline, no server needed).', 'Import code', 'Plan code copied — send it via WhatsApp!', 'Could not copy code', 'Copy plan code (WhatsApp)', 'Generates a compact offline code you can paste in WhatsApp — no server or file needed.', 'Created new plan “{0}”', 'Create as new plan', 'Add to current plan', 'Keeps your current plan untouched so you can switch between them anytime.', 'New plan name', 'Create new training plan', 'History · {0}', 'Include bar', 'Plates only', 'About bar weight', 'The weight includes the bar itself (e.g. 20 kg bar + 20 kg per side = 60 kg).', 'Ignores the bar and counts only the plates you load (e.g. 10 kg per side = 20 kg).', 'Color palette'].sort())
    for (const [source, translated] of Object.entries(ptBR)) {
      expect(placeholders(translated), source).toEqual(placeholders(source))
    }
  })

  test('translates the personal edition instead of falling back to English', () => {
    const universal = new Set(['kg', 'lb', 'g', 'kcal', 'P', 'C', 'bpm', 'Manual'])
    for (const key of Object.keys(personal)) {
      expect(ptBR[key], key).toEqual(expect.any(String))
      if (!universal.has(key)) expect(ptBR[key], key).not.toBe(key)
    }
    expect(ptBR['Your day']).toBe('Seu dia')
    expect(ptBR['Retry']).toBe('Tentar novamente')
    expect(ptBR['F']).toBe('G')
  })

  test('makes every inherited pt-PT value an explicit reviewed snapshot', () => {
    const inherited = Object.entries(pt)
      .filter(([key]) => !(key in PT_BR_OVERRIDES))
      .sort(byCodeUnit)
    const fingerprint = createHash('sha256').update(JSON.stringify(inherited)).digest('hex')

    // Every override names a real source string, so the two sets partition pt-PT's keys between
    // them and the fingerprint below covers everything not overridden. A typo'd override key
    // would otherwise sit in the file translating nothing.
    const stray = Object.keys(PT_BR_OVERRIDES).filter(key => !(key in pt))
    expect(stray, 'override keys that are not pt-PT keys').toEqual([])
    expect(Object.keys(PT_BR_OVERRIDES).length + inherited.length).toBe(Object.keys(pt).length)
    // …and each one really reaches the pack, whatever the spread order does.
    for (const [key, value] of Object.entries(PT_BR_OVERRIDES)) expect(ptBR[key], key).toBe(value)

    // The counts themselves are read off the pack rather than pinned here: a new UI string lands
    // in pt.js and pt-BR.js together and moves both, and a number in a test that every new string
    // has to be taught is a number nobody reads. What the numbers stood for is asserted above.
    // If the hash fails, review the changed keys and wording before accepting a new one. From
    // frontend/: node scripts/pt-br-inheritance-fingerprint.mjs --list
    expect(fingerprint, 'pt-PT inheritance changed; review the inherited pt-BR wording').toBe('9be6cc7996a836338e4c6d4aaa075dc40f350dad94c72ef67c0a021870720c49')
  })

  test('does not leak European Portuguese UI terms', () => {
    const text = Object.values(ptBR).join('\n')
    const europeanPortuguese = /(?:^|[^\p{L}])(?:ficheiro\p{L}*|telemóvel\p{L}*|ecrã\p{L}*|regist(?:o|am|ado|ada|ados|adas)|eliminad\p{L}*|definições|cronómetro|detetad\p{L}*|gémeos|abdómen|anca|coifa dos rotadores|escadora|completaste|acabaste|aguentas|definires|completares|aguenta|aguentaste|ficaste|viajares)(?=$|[^\p{L}])/iu
    expect(text).not.toMatch(europeanPortuguese)
    expect(text).not.toMatch(/[«»]/u)
    expect(ptBR.Save).toBe('Salvar')
    expect(ptBR.Settings).toBe('Configurações')
    expect(ptBR['Delete workout']).toBe('Excluir treino')
    expect(ptBR.Superset).toBe('Superset')
    expect(ptBR['Guest mode — data lives only in this browser.']).toContain('visitante')
    expect(ptBR['Sign in with passkey']).toContain('chave de acesso')
    expect(ptBR.band).toBe('elástico')
    expect(ptBR['resistance band']).toBe('faixa elástica')
    expect(ptBR.soleus).toBe('sóleo')
    expect(ptBR.Unpair).toBe('Desvincular')
    expect(ptBR['Choose starter plan']).toBe('Escolha um plano inicial')
    // The sign-in e-mail's strings are overridden, not inherited: pt-PT says palavra-passe and «».
    expect(ptBR['Wrong name, e-mail or password.']).toBe('Nome, e-mail ou senha incorretos.')
    expect(ptBR['Sign-in e-mail']).toBe('E-mail de login')
    for (const key of ['Name or e-mail', 'Sign in with “{0}” instead of your name', '“{0}” is saved, but signs in only once this profile has a password.', 'Type it at “Sign in with password” instead of your profile name. Nothing is ever sent to it — a forgotten password is still reset by your admin.'])
      expect(key in PT_BR_OVERRIDES, key).toBe(true)
    // So are the backup import's warning (pt-PT says cópia and registado) and the sign-in hold's
    // status (pt-PT says «À espera da tua resposta»).
    for (const key of ['The server has 1 workout that is not in this backup, logged since it was made or on another device. Replacing deletes it.', 'The server has {0} workouts that are not in this backup, logged since it was made or on another device. Replacing deletes them.', 'Replace anyway', 'Merge them in', 'Waiting for your answer about this device’s workouts', 'Nothing syncs until you say whether this device’s workouts go into your profile — tap to answer.'])
      expect(key in PT_BR_OVERRIDES, key).toBe(true)
  })
})
