// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'models.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_UserProfile _$UserProfileFromJson(Map<String, dynamic> json) => _UserProfile(
  id: json['id'] as String,
  email: json['email'] as String,
  name: json['name'] as String?,
);

Map<String, dynamic> _$UserProfileToJson(_UserProfile instance) =>
    <String, dynamic>{
      'id': instance.id,
      'email': instance.email,
      'name': instance.name,
    };

_AuthSession _$AuthSessionFromJson(Map<String, dynamic> json) => _AuthSession(
  token: json['token'] as String,
  expiresAt: json['expiresAt'] as String,
  user: UserProfile.fromJson(json['user'] as Map<String, dynamic>),
);

Map<String, dynamic> _$AuthSessionToJson(_AuthSession instance) =>
    <String, dynamic>{
      'token': instance.token,
      'expiresAt': instance.expiresAt,
      'user': instance.user,
    };

_CodeLookup _$CodeLookupFromJson(Map<String, dynamic> json) => _CodeLookup(
  title: json['title'] as String,
  explanation: json['explanation'] as String,
  sourceUrl: json['sourceUrl'] as String,
  jurisdiction: json['jurisdiction'] as String?,
  verificationHint: json['verificationHint'] as String,
);

Map<String, dynamic> _$CodeLookupToJson(_CodeLookup instance) =>
    <String, dynamic>{
      'title': instance.title,
      'explanation': instance.explanation,
      'sourceUrl': instance.sourceUrl,
      'jurisdiction': instance.jurisdiction,
      'verificationHint': instance.verificationHint,
    };

_CodeReference _$CodeReferenceFromJson(Map<String, dynamic> json) =>
    _CodeReference(
      code: json['code'] as String,
      source: json['source'] as String,
      reference: json['reference'] == null
          ? null
          : CodeLookup.fromJson(json['reference'] as Map<String, dynamic>),
    );

Map<String, dynamic> _$CodeReferenceToJson(_CodeReference instance) =>
    <String, dynamic>{
      'code': instance.code,
      'source': instance.source,
      'reference': instance.reference,
    };

_AnalysisSummary _$AnalysisSummaryFromJson(Map<String, dynamic> json) =>
    _AnalysisSummary(
      title: json['title'] as String,
      explanation: json['explanation'] as String,
      source: json['source'] as String,
      amountCents: (json['amountCents'] as num?)?.toInt(),
      confidence: $enumDecode(_$ConfidenceEnumMap, json['confidence']),
      codes:
          (json['codes'] as List<dynamic>?)
              ?.map((e) => CodeReference.fromJson(e as Map<String, dynamic>))
              .toList() ??
          const <CodeReference>[],
    );

Map<String, dynamic> _$AnalysisSummaryToJson(_AnalysisSummary instance) =>
    <String, dynamic>{
      'title': instance.title,
      'explanation': instance.explanation,
      'source': instance.source,
      'amountCents': instance.amountCents,
      'confidence': _$ConfidenceEnumMap[instance.confidence]!,
      'codes': instance.codes,
    };

const _$ConfidenceEnumMap = {Confidence.low: 'low', Confidence.high: 'high'};

_AnalysisDeadline _$AnalysisDeadlineFromJson(Map<String, dynamic> json) =>
    _AnalysisDeadline(
      label: json['label'] as String,
      date: json['date'] as String?,
      daysLeft: (json['daysLeft'] as num?)?.toInt(),
      derivation: json['derivation'] as String?,
      source: json['source'] as String,
    );

Map<String, dynamic> _$AnalysisDeadlineToJson(_AnalysisDeadline instance) =>
    <String, dynamic>{
      'label': instance.label,
      'date': instance.date,
      'daysLeft': instance.daysLeft,
      'derivation': instance.derivation,
      'source': instance.source,
    };

_AnalysisAction _$AnalysisActionFromJson(Map<String, dynamic> json) =>
    _AnalysisAction(
      step: json['step'] as String,
      howTo: json['howTo'] as String,
      urgency: $enumDecode(_$UrgencyEnumMap, json['urgency']),
    );

Map<String, dynamic> _$AnalysisActionToJson(_AnalysisAction instance) =>
    <String, dynamic>{
      'step': instance.step,
      'howTo': instance.howTo,
      'urgency': _$UrgencyEnumMap[instance.urgency]!,
    };

const _$UrgencyEnumMap = {Urgency.soon: 'soon', Urgency.normal: 'normal'};

_AnalysisReply _$AnalysisReplyFromJson(Map<String, dynamic> json) =>
    _AnalysisReply(
      scenario: json['scenario'] as String,
      draftText: json['draftText'] as String,
    );

Map<String, dynamic> _$AnalysisReplyToJson(_AnalysisReply instance) =>
    <String, dynamic>{
      'scenario': instance.scenario,
      'draftText': instance.draftText,
    };

_Analysis _$AnalysisFromJson(Map<String, dynamic> json) => _Analysis(
  id: json['id'] as String,
  documentId: json['documentId'] as String,
  documentType: $enumDecode(_$DocumentTypeEnumMap, json['documentType']),
  summary: AnalysisSummary.fromJson(json['summary'] as Map<String, dynamic>),
  deadlines: (json['deadlines'] as List<dynamic>)
      .map((e) => AnalysisDeadline.fromJson(e as Map<String, dynamic>))
      .toList(),
  actions: (json['actions'] as List<dynamic>)
      .map((e) => AnalysisAction.fromJson(e as Map<String, dynamic>))
      .toList(),
  replies: (json['replies'] as List<dynamic>)
      .map((e) => AnalysisReply.fromJson(e as Map<String, dynamic>))
      .toList(),
  model: json['model'] as String,
  inputTokens: (json['inputTokens'] as num).toInt(),
  outputTokens: (json['outputTokens'] as num).toInt(),
  createdAt: json['createdAt'] as String,
);

Map<String, dynamic> _$AnalysisToJson(_Analysis instance) => <String, dynamic>{
  'id': instance.id,
  'documentId': instance.documentId,
  'documentType': _$DocumentTypeEnumMap[instance.documentType]!,
  'summary': instance.summary,
  'deadlines': instance.deadlines,
  'actions': instance.actions,
  'replies': instance.replies,
  'model': instance.model,
  'inputTokens': instance.inputTokens,
  'outputTokens': instance.outputTokens,
  'createdAt': instance.createdAt,
};

const _$DocumentTypeEnumMap = {
  DocumentType.medicalBill: 'medical_bill',
  DocumentType.parkingTicket: 'parking_ticket',
  DocumentType.taxNotice: 'tax_notice',
  DocumentType.hoaLetter: 'hoa_letter',
  DocumentType.unknown: 'unknown',
};

_UsageSummary _$UsageSummaryFromJson(Map<String, dynamic> json) =>
    _UsageSummary(
      count: (json['count'] as num).toInt(),
      limit: (json['limit'] as num).toInt(),
      plan: $enumDecode(_$SubscriptionPlanEnumMap, json['plan']),
      period: json['period'] as String,
      quotaExceeded: json['quotaExceeded'] as bool,
      unlimited: json['unlimited'] as bool,
    );

Map<String, dynamic> _$UsageSummaryToJson(_UsageSummary instance) =>
    <String, dynamic>{
      'count': instance.count,
      'limit': instance.limit,
      'plan': _$SubscriptionPlanEnumMap[instance.plan]!,
      'period': instance.period,
      'quotaExceeded': instance.quotaExceeded,
      'unlimited': instance.unlimited,
    };

const _$SubscriptionPlanEnumMap = {
  SubscriptionPlan.free: 'free',
  SubscriptionPlan.pro: 'pro',
};

_HistoryPage _$HistoryPageFromJson(Map<String, dynamic> json) => _HistoryPage(
  items: (json['items'] as List<dynamic>)
      .map((e) => Analysis.fromJson(e as Map<String, dynamic>))
      .toList(),
  page: (json['page'] as num).toInt(),
  limit: (json['limit'] as num).toInt(),
  total: (json['total'] as num).toInt(),
);

Map<String, dynamic> _$HistoryPageToJson(_HistoryPage instance) =>
    <String, dynamic>{
      'items': instance.items,
      'page': instance.page,
      'limit': instance.limit,
      'total': instance.total,
    };

_CachedHistory _$CachedHistoryFromJson(Map<String, dynamic> json) =>
    _CachedHistory(
      savedAt: DateTime.parse(json['savedAt'] as String),
      items: (json['items'] as List<dynamic>)
          .map((e) => Analysis.fromJson(e as Map<String, dynamic>))
          .toList(),
    );

Map<String, dynamic> _$CachedHistoryToJson(_CachedHistory instance) =>
    <String, dynamic>{
      'savedAt': instance.savedAt.toIso8601String(),
      'items': instance.items,
    };
