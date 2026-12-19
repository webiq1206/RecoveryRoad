import { useSubscription } from '../providers/SubscriptionProvider';
import {chartWindow} from '../utils/recoveryAccess';
import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Stack, useIsFocused, useRouter } from 'expo-router';
import { useAllowPhoneRotation } from '../hooks/usePhonePortraitLock';
import { ScreenScrollView } from '../components/ScreenScrollView';
import { PreviewButton, previewStyles as ui } from '../components/PreviewRecoveryUI';
import { useQuickCheckInStore } from '../stores/useQuickCheckInStore';
import { useRelapse } from '../core/domains/useRelapse';
import { useRecoveryProfileStore } from '../stores/useRecoveryProfileStore';
import { useUrgeLogStore } from '../stores/useUrgeLogStore';
import { countHistoryLogs, historyEventKeys, type HistoryEventKey } from '../utils/historyLoggedEvents';
import { useUser } from '../core/domains/useUser';
import { addDaysToDateKey, getLocalDateKey } from '../utils/checkInDate';
import { formatRecoveryDate } from '../utils/recoveryDateFormat';
import { reflectionFields, type QuickEntry } from '../utils/previewRecovery';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { describeCheckInHistory } from '../utils/checkInHistorySummary';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PAGE_SIZE = 10;
type Field = typeof reflectionFields[number];
type Metric = Field['key'] | HistoryEventKey;
const eventDetails = {
  loggedUrges: { label: 'Logged urges', mark: '◆', color: '#875121', strip: '#F6EBDE' },
  loggedSlips: { label: 'Logged slips', mark: '■', color: '#963F59', strip: '#F7E9EF' },
} as const;
const chartChoices: {key:Metric;label:string}[] = [
  ...reflectionFields, ...historyEventKeys.map(key => ({key,label:eventDetails[key].label})),
];
const colors: Record<Field['key'], string> = {
  urge: '#923D77', mood: '#28648B', stress: '#8A541B', sleep: '#166C65', environment: '#5542A4',
};
const DAY_MS = 86400000;
const serial = (day: string) => Date.parse(day + 'T00:00:00Z') / DAY_MS;
const shortDate = (day: string) => new Date(day + 'T12:00:00Z').toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', timeZone: 'UTC',
});

const RANGES = [7, 14, 30] as const;
type Range = typeof RANGES[number];

const dashByMetric: Partial<Record<Field['key'], string>> = { mood: '9 4', stress: '3 4', sleep: '12 4 3 4' };
const environmentCodes = ['A', 'P', 'W', 'O', 'X'];

function TrendPlot({ fields, start, end, entries, width, activeDay, onSelect, eventKeys, loggedDays, expanded, shortLandscape }: {
  fields: readonly Field[]; start: string; end: string; entries: QuickEntry[]; width: number;
  activeDay: string; onSelect: (day: string) => void;
  eventKeys: readonly HistoryEventKey[];
  loggedDays: ReturnType<typeof countHistoryLogs>['days'];
  expanded: boolean;
  shortLandscape: boolean;
}) {
  const single = fields.length === 1;
  const environment = fields.find(field => field.key === 'environment');
  const band = !!environment && !single;
  const onlyEnvironment = !!environment && single;
  const left = onlyEnvironment ? 98 : single ? 62 : eventKeys.length ? 49 : 12;
  const top = 16;
  const right = width - 12;
  const bottom = fields.length ? (expanded ? (shortLandscape ? 156 : 205) : onlyEnvironment ? 122 : 114) : 8;
  const bandY = bottom + 22;
  const lane = (i:number) => bottom + (band ? 45 : 18) + i * 28;
  const lastY = eventKeys.length ? lane(eventKeys.length - 1) + 12 : band ? bandY + 12 : bottom;
  const height = lastY + 27;
  const days = serial(end) - serial(start) + 1;
  const x = (offset: number) => left + offset * (right - left) / (days - 1);
  const y = (index: number, levels: number) => onlyEnvironment ? top + index * (bottom - top) / (levels - 1) :
    bottom - index * (bottom - top) / (levels - 1);
  const ticks = width >= 255 && days >= 14 ? [0, Math.floor((days - 1) / 2), days - 1] : [0, days - 1];
  const levels: readonly string[] = single ? fields[0].choices : fields.length ? ['', '', ''] : [];
  const active = serial(activeDay) - serial(start);
  const pointsFor = (field: Field) => entries.flatMap(entry => {
    const index = (field.choices as readonly string[]).indexOf(entry[field.key] ?? '');
    return index < 0 ? [] : [{ day: entry.day, offset: serial(entry.day) - serial(start), index }];
  }).sort((a, b) => a.offset - b.offset);

  return <View style={styles.plotArea}>
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} accessible={false}>
      {levels.map((label, i) => <React.Fragment key={i}>
        <Line x1={left} x2={right} y1={y(i, levels.length)} y2={y(i, levels.length)} stroke="#D7DDEC" strokeWidth={1} />
        {!!label && <SvgText x={left - 6} y={y(i, levels.length) + 4} fill="#34466A" fontSize={12}
          textAnchor="end">{label}</SvgText>}
      </React.Fragment>)}
      {band && <Rect x={left - 8} y={bandY - 10} width={right - left + 16} height={20}
        rx={9} fill="#EFEBFA" />}
      {active >= 0 && active < days && <Line x1={x(active)} x2={x(active)} y1={fields.length ? top - 4 : 6}
        y2={lastY} stroke="#747E9C" strokeDasharray="4 4" />}
      {fields.filter(field => field.key !== 'environment' || onlyEnvironment).map(field => {
        const points = pointsFor(field);
        const cy = (index: number) => y(index, field.choices.length);
        const d = points.map(({ offset, index }, i) =>
          `${i > 0 && offset === points[i - 1].offset + 1 ? 'L' : 'M'} ${x(offset)} ${cy(index)}`).join(' ');
        return <React.Fragment key={field.key}>
          {!onlyEnvironment && !!d && <Path d={d} stroke={colors[field.key]} strokeWidth={2.5}
            strokeDasharray={dashByMetric[field.key]} strokeLinecap="round" fill="none" />}
          {points.map(({ day, offset, index }) => <Circle key={day} cx={x(offset)} cy={cy(index)}
            r={activeDay === day ? 4.8 : days === 30 ? 2.6 : 3.5} fill={colors[field.key]}
            stroke="#FFFFFF" strokeWidth={0.8} />)}
        </React.Fragment>;
      })}
      {band && environment && pointsFor(environment).map(({ day, offset, index }) =>
        <SvgText key={day} x={x(offset)} y={bandY + 3} fill="#483487" textAnchor="middle"
          fontSize={days === 30 && width < 330 ? 7.5 : 10} fontWeight="700">{environmentCodes[index]}</SvgText>)}
      {eventKeys.map((kind, i) => {
        const {color,strip} = eventDetails[kind];
        const cy = lane(i);
        return <React.Fragment key={kind}>
          <Rect x={left-6} y={cy-10} width={right-left+12} height={20} rx={8} fill={strip}/>
          <SvgText x={left-9} y={cy+4} fill={color} fontSize={10} fontWeight="700" textAnchor="end">
            {kind==='loggedUrges'?'Urges':'Slips'}
          </SvgText>
          {Array.from({length:days},(_,offset)=>{
            const day=addDaysToDateKey(start,offset), count=loggedDays[day]?.[kind]??0;
            if (!count) return null;
            const size=width<355&&days===30?3:5;
            const cx=x(offset);
            return kind==='loggedUrges'
              ? <Path key={day} d={`M ${cx} ${cy-size} L ${cx+size} ${cy} L ${cx} ${cy+size} L ${cx-size} ${cy} Z`}
                fill={color} stroke={activeDay===day?'#152B43':'none'} strokeWidth={1.4}/>
              : <Rect key={day} x={cx-size} y={cy-size} width={2*size} height={2*size} rx={1}
                fill={color} stroke={activeDay===day?'#152B43':'none'} strokeWidth={1.4}/>;
          })}
        </React.Fragment>;
      })}
      {ticks.map((offset, i) => <SvgText key={offset} x={x(offset)} y={height - 5} fill="#445575" fontSize={11}
        textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'}>
        {shortDate(addDaysToDateKey(start, offset))}
      </SvgText>)}
    </Svg>
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.plotTargets, { left: left - 3, right: width - right - 3 }]}>
      {Array.from({ length: days }, (_, i) => {
        const day = addDaysToDateKey(start, i);
        return <Pressable key={day} accessible={false} tabIndex={-1} testID={`shared-chart-${day}`}
          style={[styles.plotTarget, { flex: i === 0 || i === days - 1 ? 0.5 : 1 }]}
          onPress={() => onSelect(day)} />;
      })}
    </View>
  </View>;
}

export default function CheckInHistory() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile } = useUser();
  const { entries, load, ready } = useQuickCheckInStore();
  const [error, setError] = useState(false);
  const {entries:urgeEntries,load:loadUrges,ready:urgeReady} = useUrgeLogStore();
  const {timelineEvents} = useRelapse();
  const slipReady=useRecoveryProfileStore.use.hasHydrated();
  const [urgeError,setUrgeError]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const focused = useIsFocused();
  const {width:windowWidth,height:windowHeight} = useWindowDimensions();
  const shortLandscape = expanded && windowWidth > windowHeight && windowHeight < 560;
  useAllowPhoneRotation(expanded && focused);
  useEffect(()=>{
    if (!expanded || Platform.OS!=='web' || typeof document==='undefined') return;
    const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setExpanded(false);};
    document.addEventListener('keydown',close);
    return ()=>document.removeEventListener('keydown',close);
  },[expanded]);
  useEffect(()=>{void loadUrges().catch(()=>setUrgeError(true));},[loadUrges]);
  const {isPremium}=useSubscription();
  const [requested, setRange] = useState<Range>(7);
  const [page, setPage] = useState(0);
  const [archive, setArchive] = useState(false);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [metrics, setMetrics] = useState<Metric[]>(() => chartChoices.map(field => field.key));
  const [chartWidth, setChartWidth] = useState(0);
  const [activeDay, setActiveDay] = useState<string>();
  useEffect(() => {
    void load().catch(() => setError(true));
  }, [load]);

  const {start:cutoff, end:today, span:range}=chartWindow(getLocalDateKey(),requested,page,isPremium);
  const savedEntries = !isPremium && archive ? [...entries].sort((a,b)=>b.day.localeCompare(a.day)) : null;
  const quick = entries.filter(entry => entry.day >= cutoff && entry.day <= today)
    .sort((a, b) => b.day.localeCompare(a.day));
  const count = quick.length;
  const start = cutoff;
  const fields = reflectionFields.filter(field => metrics.includes(field.key));
  const eventKeys = historyEventKeys.filter(key => metrics.includes(key));
  const loadedEventKeys = eventKeys.filter(key => key==='loggedUrges' ? urgeReady : slipReady);
  const {days:loggedDays,totals} = countHistoryLogs(urgeEntries,timelineEvents,start,today);
  const hasAnswers = fields.some(field => quick.some(entry => !!entry[field.key]));
  const latestAnswerDay = quick.find(entry => fields.some(field => !!entry[field.key]))?.day;
  const latestLogDay = Object.keys(loggedDays).filter(day => loadedEventKeys.some(key => loggedDays[day]?.[key])).sort().at(-1);
  const latestDay = [latestAnswerDay,latestLogDay].filter(Boolean).sort().at(-1);
  const focusedDay = activeDay && activeDay >= start && activeDay <= today ? activeDay : latestDay ?? today;
  const selectedEntry = quick.find(entry => entry.day === focusedDay);
  const summaries = describeCheckInHistory(quick, fields);
  const allSelected = metrics.length === chartChoices.length;
  const chooseRange=(period:Range)=>{
    if(!isPremium && period>7){setExpanded(false);router.navigate('/subscription-plans');return;}
    setPage(0);setRange(period);setLimit(PAGE_SIZE);setActiveDay(undefined);};
  const rangeChoices=RANGES.map(period =>
    <PreviewButton key={period} quiet selected={range === period}
      surface={{backgroundColor:range===period?"#BFDCCA":"#D2EBDD",borderColor:range===period?"#547C65":"#95B7A4",textColor:"#244C3D"}}
      label={`${range===period?"✓ ":""}${period} days${period>7&&!isPremium?' · Premium':''}`} accessibilityLabel={`${period} days${period>7&&!isPremium?' · Premium':''}`} testID={`fg-history-range-${period}`}
      onPress={()=>chooseRange(period)}/>);
  const closeExpansion=()=>setExpanded(false);

  const trendCard = <View testID="fg-history-trends-card" style={[ui.card,expanded&&styles.expandedCard]}>
      <View style={styles.trendHeader}>
        <Text accessibilityRole="header" style={ui.section}>Trends over time</Text>
        {!expanded && <PreviewButton quiet label="Expand full page" testID="fg-trends-expand" onPress={()=>setExpanded(true)}/>}
      </View>
      {expanded && <View style={ui.row}>{rangeChoices}</View>}
      <Text style={ui.small} accessibilityLiveRegion="polite">
        {range} calendar days shown · {metrics.length} selected
      </Text>
      <View style={ui.row}>
        <PreviewButton quiet label={allSelected ? 'Clear all' : 'Select all'} onPress={() =>
          setMetrics(allSelected ? [] : chartChoices.map(field => field.key))} />
        {chartChoices.map(field => <PreviewButton key={field.key} quiet selected={metrics.includes(field.key)}
          label={field.label} onPress={() => setMetrics(values => values.includes(field.key) ?
            values.filter(key => key !== field.key) : [...values, field.key])} />)}
      </View>
      {eventKeys.includes('loggedUrges')&&!urgeReady&&<Text style={ui.small}>{urgeError?'Could not load logged urges.':'Loading logged urges…'}</Text>}
      {eventKeys.includes('loggedSlips')&&!slipReady&&<Text style={ui.small}>Loading logged slips…</Text>}
      {!metrics.length ? <Text style={ui.text}>Choose one or more items to chart.</Text> :
        !hasAnswers && !loadedEventKeys.length ? <Text style={ui.text}>No answers for these selections in this range.</Text> :
        <>
          <Text style={ui.small}>Tap a date or use the arrows. Check-in gaps mean no answer was saved. A blank log row means no entries were recorded for that day.</Text>
          <View style={styles.dateNav}>
            <Pressable style={styles.dateArrow} accessibilityRole="button" accessibilityLabel="Previous chart day"
              disabled={focusedDay === start} onPress={() => setActiveDay(addDaysToDateKey(focusedDay, -1))}>
              <Text style={[styles.arrowText, focusedDay === start && styles.arrowDisabled]}>‹</Text>
            </Pressable>
            <Text style={styles.dateText} accessibilityLiveRegion="polite">{shortDate(focusedDay)}</Text>
            <Pressable style={styles.dateArrow} accessibilityRole="button" accessibilityLabel="Next chart day"
              disabled={focusedDay === today} onPress={() => setActiveDay(addDaysToDateKey(focusedDay, 1))}>
              <Text style={[styles.arrowText, focusedDay === today && styles.arrowDisabled]}>›</Text>
            </Pressable>
          </View>
          <View testID="daily-trends" onLayout={event => setChartWidth(Math.floor(event.nativeEvent.layout.width))} style={styles.charts}>
            {chartWidth >= 155 && <TrendPlot fields={fields} start={start} end={today} entries={quick}
              width={chartWidth} activeDay={focusedDay} onSelect={setActiveDay} eventKeys={loadedEventKeys} loggedDays={loggedDays} expanded={expanded} shortLandscape={shortLandscape} />}
          </View>
          <View style={styles.answerGrid} accessibilityLiveRegion="polite">
            {fields.map(field => <View key={field.key} style={styles.answerItem}>
              <Text style={[styles.legendMark, { color: colors[field.key] }]} accessible={false}>
                {field.key === 'environment' ? '■' : field.key === 'mood' ? '− −' : field.key === 'stress' ? '···' :
                  field.key === 'sleep' ? '− ·' : '━'}
              </Text>
              <View style={styles.answerText}>
                <Text style={[styles.plotTitle, { color: colors[field.key] }]}>{field.label}</Text>
                <Text style={styles.plotAnswer}>{selectedEntry?.[field.key] ?? 'No answer'}</Text>
              </View>
            </View>)}
            {loadedEventKeys.map(key => {
              const info=eventDetails[key], value=loggedDays[focusedDay]?.[key]??0;
              return <View key={key} style={styles.answerItem} testID={`fg-day-${key}`}>
                <Text accessible={false} style={[styles.legendMark,{color:info.color}]}>{info.mark}</Text>
                <View style={styles.answerText}><Text style={[styles.plotTitle,{color:info.color}]}>{info.label}</Text>
                  <Text style={styles.plotAnswer}>{value} logged</Text></View>
              </View>;
            })}
          </View>
          {fields.length > 1 && fields.some(field => field.key === 'environment') &&
            <Text style={ui.small}>Environment: {reflectionFields[4].choices.map((choice, i) =>
              `${environmentCodes[i]} = ${choice}`).join(' · ')}</Text>}
          {fields.length > 1 && <Text style={ui.small}>Each line uses its own answer scale. A shared height is not a shared score.</Text>}
          <View testID="fg-history-summary" style={styles.summary}>
            <Text accessibilityRole="header" style={ui.section}>{fields.length?'Patterns in your check-ins':'Logged activity'}</Text>
            {loadedEventKeys.map(key=><Text key={key} testID={`fg-total-${key}`} style={ui.text}>
              {eventDetails[key].label}: {totals[key]} in this {range}-day period.
            </Text>)}
            {loadedEventKeys.length>0&&<Text style={ui.small}>These are counts of saved logs, not a measure of intensity or recovery progress.</Text>}
            {summaries.map(line => <Text key={line} style={ui.text}>{line}</Text>)}
            {fields.length > 1 && <Text style={ui.small}>These patterns use days when you answered both questions. They don’t tell us what caused what.</Text>}
          </View>
        </>}
    </View>;
  return <ScreenScrollView testID="fg-history" style={ui.screen} contentContainerStyle={[ui.content, { paddingTop: insets.top + 8 }]}>
    <Stack.Screen options={{ headerShown: false }} />
    <Pressable accessibilityRole="link" onPress={() => router.replace('/(tabs)/progress')} style={styles.back}>
      <Text style={[ui.small, styles.backText]}>Back to Progress</Text>
    </Pressable>
    <Text accessibilityRole="header" style={ui.hero}>Daily Check-in history</Text>
    {Platform.OS === 'web' && profile.name === 'Preview' &&
      <Text style={ui.small}>Preview only · Includes sample entries.</Text>}
    <View testID="fg-history-period" style={[ui.card, {backgroundColor:"#E5F5EB",borderColor:"#B6D3C3"}]}>
      <Text style={[ui.small,{color:"#244C3D"}]}>Show entries from</Text>
      <View style={ui.row}>{!expanded && rangeChoices}</View>
      <Text style={[ui.text,{color:"#244C3D"}]} accessibilityLiveRegion="polite">
        {error ? 'Could not load your entries.' : !ready ? 'Loading entries…' :
          count === 0 ? 'No entries in this date range.' : `${count} ${count === 1 ? 'entry' : 'entries'}`}
      </Text>
      {isPremium && <View style={ui.row}>
        <PreviewButton quiet label="Earlier" onPress={()=>{setPage(p=>p+1);setActiveDay(undefined);}}/>
        {page>0 && <>
          <PreviewButton quiet label="Later" onPress={()=>{setPage(p=>p-1);setActiveDay(undefined);}}/>
          <PreviewButton quiet label="Latest" onPress={()=>{setPage(0);setActiveDay(undefined);}}/>
        </>}
      </View>}
      {ready && <Text style={[ui.small,{color:"#244C3D"}]}>
        {formatRecoveryDate(start, profile.dateFormat)} to {formatRecoveryDate(today, profile.dateFormat)}
      </Text>}
    </View>
    {ready && !error && !expanded && trendCard}
    <Modal visible={expanded} animationType="none" presentationStyle="fullScreen"
      supportedOrientations={['portrait', 'landscape-left', 'landscape-right']} onRequestClose={closeExpansion}>
      {expanded&&<View style={[ui.screen,{paddingTop:insets.top,paddingLeft:insets.left,paddingRight:insets.right}]} testID="fg-trends-expanded" accessibilityViewIsModal>
        <View style={styles.expandedBar}><PreviewButton quiet label="Close expanded trends" onPress={closeExpansion}/></View>
        <ScrollView contentContainerStyle={[styles.expandedScroll,{paddingBottom:16+insets.bottom}]} keyboardShouldPersistTaps="handled">
          {trendCard}
        </ScrollView>
      </View>}
    </Modal>
    {ready && !isPremium && entries.length>quick.length && <PreviewButton quiet
      label={archive?'Show this week':'Read all saved entries'} onPress={()=>{setArchive(!archive);setLimit(PAGE_SIZE);}}/>}
    {ready && (savedEntries??quick).slice(0, limit).map(entry =>
      <View key={entry.day} testID="fg-history-entry" style={ui.card}>
        <Text style={ui.section}>{formatRecoveryDate(entry.day, profile.dateFormat)}</Text>
        <View style={styles.grid}>
          {reflectionFields.flatMap(({ key, label }) => entry[key] ?
            [<Text key={key} style={ui.small}>{label}: {entry[key]}</Text>] : [])}
        </View>
      </View>)}
    {ready && (savedEntries?.length??count) > limit && <PreviewButton quiet label="Show older entries" onPress={() => setLimit(limit + PAGE_SIZE)} />}
  </ScreenScrollView>;
}
const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', marginBottom: -10 },
  backText: { color: '#4A427A', textDecorationLine: 'underline', fontWeight: '700' },
  trendHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:8},
  expandedBar:{alignItems:'flex-end',paddingHorizontal:16,paddingVertical:8},
  expandedCard:{borderRadius:0,borderWidth:0,flexGrow:1},
  expandedScroll:{flexGrow:1},
  charts: { alignSelf: 'stretch', gap: 10 },
  plotTitle: { fontSize: 16, fontWeight: '800' },
  plotAnswer: { color: '#243453', fontSize: 14, fontWeight: '700', minHeight: 19 },
  answerGrid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 13, rowGap: 7 },
  answerItem: { flexDirection: 'row', alignItems: 'flex-start', minWidth: '43%', gap: 6 },
  answerText: { flexShrink: 1 },
  legendMark: { width: 27, fontSize: 13, fontWeight: '800', paddingTop: 3 },
  summary: { borderRadius: 14, backgroundColor: '#EFF1FA', padding: 13, gap: 5 },
  plotArea: { position: 'relative' },
  plotTargets: { position: 'absolute', top: 0, bottom: 0, flexDirection: 'row' },
  plotTarget: { minHeight: 44 },
  dateNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 13, backgroundColor: '#EFF1FA' },
  dateArrow: { minWidth: 50, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  arrowText: { fontSize: 26, color: '#4A427A', lineHeight: 29 },
  arrowDisabled: { color: '#8C96AD' },
  dateText: { color: '#243453', fontSize: 15, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 17, rowGap: 4 },
});
