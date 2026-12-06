import 'package:freezed_annotation/freezed_annotation.dart';

part 'models.freezed.dart';
part 'models.g.dart';

enum DocumentType {
  @JsonValue('medical_bill')
  medicalBill,
  @JsonValue('parking_ticket')
  parkingTicket,
  @JsonValue('tax_notice')
  taxNotice,
  @JsonValue('hoa_letter')
  hoaLetter,
  @JsonValue('unknown')
  unknown,
}

enum Confidence { low, high }

enum Urgency { soon, normal }

enum SubscriptionPlan { free, pro }

@freezed
abstract class UserProfile with _$UserProfile {
  const factory UserProfile({
    required String id,
    required String email,
    String? name,
  }) = _UserProfile;

  factory UserProfile.fromJson(Map<String, dynamic> json) =>
      _$UserProfileFromJson(json);
}

@freezed
abstract class AuthSession with _$AuthSession {
  const factory AuthSession({
    required String token,
    required String expiresAt,
    required UserProfile user,
  }) = _AuthSession;

  factory AuthSession.fromJson(Map<String, dynamic> json) =>
      _$AuthSessionFromJson(json);
}

@freezed
abstract class CodeLookup with _$CodeLookup {
  const factory CodeLookup({
    required String title,
    required String explanation,
    required String sourceUrl,
    String? jurisdiction,
    required String verificationHint,
  }) = _CodeLookup;

  factory CodeLookup.fromJson(Map<String, dynamic> json) =>
      _$CodeLookupFromJson(json);
}

@freezed
abstract class CodeReference with _$CodeReference {
  const factory CodeReference({
    required String code,
    required String source,
    CodeLookup? reference,
  }) = _CodeReference;

  factory CodeReference.fromJson(Map<String, dynamic> json) =>
      _$CodeReferenceFromJson(json);
}

@freezed
abstract class AnalysisSummary with _$AnalysisSummary {
  const factory AnalysisSummary({
    required String title,
    required String explanation,
    required String source,
    int? amountCents,
    required Confidence confidence,
    @Default(<CodeReference>[]) List<CodeReference> codes,
  }) = _AnalysisSummary;

  factory AnalysisSummary.fromJson(Map<String, dynamic> json) =>
      _$AnalysisSummaryFromJson(json);
}

@freezed
abstract class AnalysisDeadline with _$AnalysisDeadline {
  const factory AnalysisDeadline({
    required String label,
    String? date,
    int? daysLeft,
    String? derivation,
    required String source,
  }) = _AnalysisDeadline;

  factory AnalysisDeadline.fromJson(Map<String, dynamic> json) =>
      _$AnalysisDeadlineFromJson(json);
}

@freezed
abstract class AnalysisAction with _$AnalysisAction {
  const factory AnalysisAction({
    required String step,
    required String howTo,
    required Urgency urgency,
  }) = _AnalysisAction;

  factory AnalysisAction.fromJson(Map<String, dynamic> json) =>
      _$AnalysisActionFromJson(json);
}

@freezed
abstract class AnalysisReply with _$AnalysisReply {
  const factory AnalysisReply({
    required String scenario,
    required String draftText,
  }) = _AnalysisReply;

  factory AnalysisReply.fromJson(Map<String, dynamic> json) =>
      _$AnalysisReplyFromJson(json);
}

@freezed
abstract class Analysis with _$Analysis {
  const factory Analysis({
    required String id,
    required String documentId,
    required DocumentType documentType,
    required AnalysisSummary summary,
    required List<AnalysisDeadline> deadlines,
    required List<AnalysisAction> actions,
    required List<AnalysisReply> replies,
    required String model,
    required int inputTokens,
    required int outputTokens,
    required String createdAt,
  }) = _Analysis;

  factory Analysis.fromJson(Map<String, dynamic> json) =>
      _$AnalysisFromJson(json);
}

@freezed
abstract class UsageSummary with _$UsageSummary {
  const factory UsageSummary({
    required int count,
    required int limit,
    required SubscriptionPlan plan,
    required String period,
    required bool quotaExceeded,
    required bool unlimited,
  }) = _UsageSummary;

  factory UsageSummary.fromJson(Map<String, dynamic> json) =>
      _$UsageSummaryFromJson(json);
}

@freezed
abstract class HistoryPage with _$HistoryPage {
  const factory HistoryPage({
    required List<Analysis> items,
    required int page,
    required int limit,
    required int total,
  }) = _HistoryPage;

  factory HistoryPage.fromJson(Map<String, dynamic> json) =>
      _$HistoryPageFromJson(json);
}

@freezed
abstract class CachedHistory with _$CachedHistory {
  const factory CachedHistory({
    required DateTime savedAt,
    required List<Analysis> items,
  }) = _CachedHistory;

  factory CachedHistory.fromJson(Map<String, dynamic> json) =>
      _$CachedHistoryFromJson(json);
}
