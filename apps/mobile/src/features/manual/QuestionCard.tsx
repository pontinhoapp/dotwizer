import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/shared/cards/Card";
import { colors } from "@/shared/theme/colors";
import { fonts } from "@/shared/theme/fonts";
import { Icon } from "@/shared/ui/Icon";
import { Notice } from "@/shared/ui/Notice";
import { Option, optionTextColor } from "@/shared/ui/Option";
import manual from "@/messages/manual.json";
import { cardNames, cardView } from "./cardView";
import type { Answer, Question } from "./steps";

const CARD_WIDTH = 40;
const OVERLAP = -20;

export function QuestionCard({ text, given = [], answers }: Question) {
  const [chosen, setChosen] = useState<Answer>();

  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>{manual.yourTurn}</Text>
      <Text style={styles.question}>{text}</Text>
      {given.length > 0 && (
        <View style={styles.given}>
          {given.map((ids) => (
            <View key={ids.join()} accessible accessibilityRole="image" accessibilityLabel={cardNames(ids)}>
              <CardRow ids={ids} />
            </View>
          ))}
        </View>
      )}
      <View style={styles.answers}>
        {answers.map((answer) => (
          <AnswerOption key={answer.why} answer={answer} selected={answer === chosen} onPress={() => setChosen(answer)} />
        ))}
      </View>
      <View accessibilityLiveRegion="polite">
        {chosen && <Notice tone={chosen.right ? "success" : "danger"} text={`${chosen.right ? manual.right : manual.wrong} ${chosen.why}`} />}
      </View>
    </View>
  );
}

type AnswerOptionProps = { answer: Answer; selected: boolean; onPress: () => void };

function AnswerOption({ answer, selected, onPress }: AnswerOptionProps) {
  const { cards = [], text = "", right } = answer;
  const color = right ? colors.gain : colors.loss;

  return (
    <Option selected={selected} onPress={onPress} label={text || cardNames(cards)} style={[styles.answer, selected && { borderColor: color }]}>
      {cards.length > 0 && <CardRow ids={cards} />}
      {text !== "" && <Text style={[styles.answerText, { color: optionTextColor(selected) }]}>{text}</Text>}
      {selected && (
        <View style={[styles.mark, { backgroundColor: color }]}>
          <Icon name={right ? "check" : "alert"} size={14} color={colors.night} />
        </View>
      )}
    </Option>
  );
}

function CardRow({ ids }: { ids: string[] }) {
  return (
    <View style={styles.cards}>
      {ids.map((id, index) => (
        <View key={id} style={index > 0 && styles.overlapped}>
          <Card card={cardView(id)} width={CARD_WIDTH} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12, padding: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  kicker: { color: colors.action, fontSize: 13, fontFamily: fonts.semibold },
  question: { color: colors.text, fontSize: 16, lineHeight: 22, fontFamily: fonts.semibold },
  given: { flexDirection: "row", justifyContent: "center", gap: 16 },
  answers: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8 },
  answer: { flexGrow: 1, paddingHorizontal: 6, paddingVertical: 10 },
  answerText: { fontSize: 14, fontFamily: fonts.semibold },
  mark: { position: "absolute", top: -7, right: -5, width: 22, height: 22, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  cards: { flexDirection: "row" },
  overlapped: { marginLeft: OVERLAP },
});
