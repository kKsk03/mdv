import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'
import type { Ref } from 'vue'
import MdvChoice from '../components/MdvChoice.vue'
import MdvChoiceGroup from '../components/MdvChoiceGroup.vue'
import type {
  MdvChoiceModelValue,
  MdvChoiceSpacing,
  MdvChoiceValue,
} from '../components/choice.types'

enableAutoUnmount(afterEach)

afterEach(() => {
  document.body.innerHTML = ''
})

function groupExample(
  model: Ref<MdvChoiceModelValue>,
  options: Array<{ value: MdvChoiceValue; label: string; disabled?: boolean }>,
  groupProps: Record<string, unknown> = {},
) {
  return defineComponent({
    render: () =>
      h(
        MdvChoiceGroup,
        {
          label: '分类',
          ...groupProps,
          modelValue: model.value,
          'onUpdate:modelValue': (value: MdvChoiceModelValue) => {
            model.value = value
          },
        },
        {
          default: () =>
            options.map((option) =>
              h(MdvChoice, {
                key: String(option.value),
                value: option.value,
                label: option.label,
                disabled: option.disabled,
              }),
            ),
        },
      ),
  })
}

describe('MdvChoiceGroup', () => {
  it('renders a labeled native radio group and forwards form attributes', async () => {
    const model = ref<MdvChoiceModelValue>('all')
    const wrapper = mount(
      groupExample(
        model,
        [
          { value: 'all', label: '全部' },
          { value: 'news', label: '公告' },
        ],
        {
          name: 'category',
          form: 'filters',
          id: 'category-choice',
          class: 'custom-group',
          'aria-describedby': 'category-help',
        },
      ),
    )

    const inputs = wrapper.findAll<HTMLInputElement>('input[type="radio"]')
    expect(wrapper.get('fieldset').attributes()).toMatchObject({
      id: 'category-choice',
      role: 'radiogroup',
      'aria-describedby': 'category-help',
    })
    expect(wrapper.classes()).toContain('custom-group')
    expect(wrapper.get('legend').text()).toBe('分类')
    expect(inputs.map((input) => input.element.checked)).toEqual([true, false])
    expect(inputs.map((input) => input.attributes('name'))).toEqual(['category', 'category'])
    expect(inputs.map((input) => input.attributes('form'))).toEqual(['filters', 'filters'])
    expect(inputs.map((input) => input.attributes('tabindex'))).toEqual(['0', '-1'])

    await inputs[1]!.setValue()
    expect(model.value).toBe('news')
    expect(inputs.map((input) => input.element.checked)).toEqual([false, true])
  })

  it('defaults to the filled variant', () => {
    const model = ref<MdvChoiceModelValue>('all')
    const wrapper = mount(groupExample(model, [{ value: 'all', label: '全部' }]))

    expect(wrapper.get('.mdv-choice-group').classes()).toContain('mdv-choice-group--filled')
  })

  it.each(['filled', 'tonal', 'outlined'] as const)('applies the %s variant class', (variant) => {
    const model = ref<MdvChoiceModelValue>('all')
    const wrapper = mount(groupExample(model, [{ value: 'all', label: '全部' }], { variant }))

    expect(wrapper.get('.mdv-choice-group').classes()).toContain(`mdv-choice-group--${variant}`)
  })

  it('uses roving radio navigation and skips disabled choices', async () => {
    const model = ref<MdvChoiceModelValue>('first')
    const wrapper = mount(
      groupExample(model, [
        { value: 'first', label: '全部' },
        { value: 'disabled', label: '暂不可用', disabled: true },
        { value: 'last', label: '公告' },
      ]),
      { attachTo: document.body },
    )
    const inputs = wrapper.findAll<HTMLInputElement>('input[type="radio"]')

    expect(inputs.map((input) => input.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    await inputs[0]!.trigger('keydown', { key: 'ArrowRight' })
    expect(model.value).toBe('last')
    expect(inputs.map((input) => input.element.checked)).toEqual([false, false, true])
    expect(document.activeElement).toBe(inputs[2]!.element)

    await inputs[2]!.trigger('keydown', { key: 'Home' })
    expect(model.value).toBe('first')
    expect(document.activeElement).toBe(inputs[0]!.element)
    await nextTick()
    expect(inputs.map((input) => input.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
  })

  it('enforces group required state and restores the initial value on form reset', async () => {
    const model = ref<MdvChoiceModelValue>(null)
    const wrapper = mount(
      defineComponent({
        render: () =>
          h('form', { id: 'choice-form' }, [
            h(
              MdvChoiceGroup,
              {
                modelValue: model.value,
                'onUpdate:modelValue': (value: MdvChoiceModelValue) => {
                  model.value = value
                },
                label: '分类',
                name: 'category',
                required: true,
              },
              {
                default: () => [
                  h(MdvChoice, { value: 'all', label: '全部' }),
                  h(MdvChoice, { value: 'news', label: '公告' }),
                ],
              },
            ),
            h('button', { type: 'reset' }, '重置'),
          ]),
      }),
      { attachTo: document.body },
    )
    const inputs = wrapper.findAll<HTMLInputElement>('input[type="radio"]')

    expect(inputs[0]!.element.required).toBe(true)
    expect(inputs[1]!.element.required).toBe(false)
    await inputs[1]!.setValue()
    expect(model.value).toBe('news')
    expect(inputs.some((input) => input.element.required)).toBe(false)

    await wrapper.get('button[type="reset"]').trigger('click')
    await Promise.resolve()
    await nextTick()
    expect(model.value).toBe(null)
    expect(inputs.map((input) => input.element.checked)).toEqual([false, false])
    expect(inputs[0]!.element.required).toBe(true)
  })

  it('forwards choice attributes to the native input and styles to the choice label', () => {
    const wrapper = mount(MdvChoice, {
      props: { value: 'news', label: '公告' },
      attrs: {
        id: 'news-choice',
        name: 'category',
        'aria-label': '公告分类',
        'data-kind': 'category',
        class: 'custom-choice',
      },
    })

    expect(wrapper.classes()).toContain('custom-choice')
    expect(wrapper.get('input').attributes()).toMatchObject({
      id: 'news-choice',
      name: 'category',
      value: 'news',
      'aria-label': '公告分类',
      'data-kind': 'category',
    })
    expect(wrapper.get('input').attributes('type')).toBe('radio')
    expect(wrapper.text()).toBe('公告')
  })

  it.each([
    { spacing: 'compact', expectedGap: '8px' },
    { spacing: 'standard', expectedGap: '12px 20px' },
    { spacing: 'comfortable', expectedGap: '20px 28px' },
    { spacing: 6, expectedGap: '6px' },
    { spacing: '0.5rem', expectedGap: '0.5rem' },
  ] satisfies Array<{ spacing: MdvChoiceSpacing; expectedGap: string }>)(
    'applies $spacing spacing and the group-level variant',
    ({ spacing, expectedGap }) => {
      const model = ref<MdvChoiceModelValue>('all')
      const wrapper = mount(
        groupExample(
          model,
          [
            { value: 'all', label: '全部' },
            { value: 'news', label: '公告' },
          ],
          { shape: 'round', variant: 'tonal', spacing },
        ),
      )
      const group = wrapper.get('.mdv-choice-group')
      const options = wrapper.get('.mdv-choice-group__options')
      const choices = wrapper.findAll('.mdv-choice')

      expect(group.classes()).toContain('mdv-choice-group--round')
      expect(group.classes()).toContain('mdv-choice-group--tonal')
      expect(options.attributes('style')).toContain(`gap: ${expectedGap}`)
      expect(choices[0]!.classes()).toContain('mdv-choice--selected')
      expect(choices[1]!.classes()).not.toContain('mdv-choice--selected')
      wrapper.unmount()
    },
  )

  it('uses the group color for selected text and tonal fill roles', () => {
    const model = ref<MdvChoiceModelValue>('all')
    const wrapper = mount(
      groupExample(
        model,
        [
          { value: 'all', label: '全部' },
          { value: 'news', label: '公告' },
        ],
        { color: 'secondary', variant: 'tonal' },
      ),
    )
    const group = wrapper.get('.mdv-choice-group')
    const groupElement = group.element as HTMLElement

    expect(groupElement.style.getPropertyValue('--mdv-choice-color')).toBe(
      'var(--mdv-sys-color-secondary)',
    )
    expect(groupElement.style.getPropertyValue('--mdv-choice-on-color')).toBe(
      'var(--mdv-sys-color-on-secondary)',
    )
    expect(groupElement.style.getPropertyValue('--mdv-choice-container-color')).toBe(
      'var(--mdv-sys-color-secondary-container)',
    )
    expect(groupElement.style.getPropertyValue('--mdv-choice-on-container-color')).toBe(
      'var(--mdv-sys-color-on-secondary-container)',
    )
    wrapper.unmount()
  })

  it('keeps selected values distinct when their types differ', async () => {
    const model = ref<MdvChoiceModelValue>(1)
    const wrapper = mount(
      groupExample(model, [
        { value: 1, label: '数字' },
        { value: '1', label: '字符串' },
      ]),
    )

    const inputs = wrapper.findAll<HTMLInputElement>('input[type="radio"]')
    expect(inputs.map((input) => input.element.checked)).toEqual([true, false])
    await inputs[1]!.setValue()
    expect(model.value).toBe('1')
  })
})
