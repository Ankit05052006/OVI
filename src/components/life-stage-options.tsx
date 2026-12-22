import { StyleSheet, View } from 'react-native';

import type { TranslationKey } from '@/i18n';
import { useT } from '@/i18n/use-t';
import type { LifeStage } from '@/lib/settings';
import { spacing } from '@/theme/tokens';
import { OptionCard } from './option-card';

type LifeStageOption = {
  code: LifeStage | 'none';
  titleKey: TranslationKey;
  extra?: TranslationKey;
};

export const LIFE_STAGE_OPTIONS: LifeStageOption[] = [
  { code: 'girl', titleKey: 'onboarding.lifeGirl' },
  { code: 'woman', titleKey: 'onboarding.lifeWoman' },
  { code: 'homemaker', titleKey: 'onboarding.lifeHomemaker' },
  { code: 'mother', titleKey: 'onboarding.lifeMother' },
  { code: 'midlife', titleKey: 'onboarding.lifeMidlife' },
  { code: 'senior', titleKey: 'onboarding.lifeSenior' },
  { code: 'village', titleKey: 'onboarding.lifeVillage' },
  { code: 'none', titleKey: 'onboarding.lifeNone', extra: 'onboarding.lifeNoneNote' },
];

type Props = {
  value: ReadonlyArray<LifeStage>;
  onChange: (next: ReadonlyArray<LifeStage>) => void;
  testIDPrefix?: string;
};

export function LifeStageOptions({ value, onChange, testIDPrefix = 'life-stage' }: Props) {
  const t = useT();
  return (
    <View style={styles.options}>
      {LIFE_STAGE_OPTIONS.map((opt) => (
        <OptionCard
          key={opt.code}
          testID={`${testIDPrefix}-${opt.code}`}
          title={t(opt.titleKey)}
          body={opt.extra ? t(opt.extra) : undefined}
          selected={opt.code === 'none' ? value.length === 0 : value.includes(opt.code as LifeStage)}
          onPress={() => {
            if (opt.code === 'none') {
              onChange([]);
            } else {
              const code = opt.code as LifeStage;
              if (value.includes(code)) onChange(value.filter((item) => item !== code));
              else onChange([...value, code]);
            }
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  options: { gap: spacing.md, marginTop: spacing.xs },
});
