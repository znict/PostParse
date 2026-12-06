// GENERATED CODE - DO NOT MODIFY BY HAND
// coverage:ignore-file
// ignore_for_file: type=lint, type=warning, deprecated_member_use, deprecated_member_use_from_same_package
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'models.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

// GENERATED CODE - DO NOT MODIFY BY HAND
// dart format off
T _$identity<T>(T value) => value;

/// @nodoc
mixin _$UserProfile {

 String get id; String get email; String? get name;
/// Create a copy of UserProfile
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$UserProfileCopyWith<UserProfile> get copyWith => _$UserProfileCopyWithImpl<UserProfile>(this as UserProfile, _$identity);

  /// Serializes this UserProfile to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as UserProfile;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is UserProfile&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.email, _this.email) || other.email == _this.email)&&(identical(other.name, _this.name) || other.name == _this.name));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as UserProfile;
  return Object.hash(runtimeType,_this.id,_this.email,_this.name);
}

@override
String toString() {
  final _this = this as UserProfile;
  return 'UserProfile(id: ${_this.id}, email: ${_this.email}, name: ${_this.name})';
}


}

/// @nodoc
abstract mixin class $UserProfileCopyWith<$Res>  {
  factory $UserProfileCopyWith(UserProfile value, $Res Function(UserProfile) _then) = _$UserProfileCopyWithImpl;
@useResult
$Res call({
 String id, String email, String? name
});




}
/// @nodoc
class _$UserProfileCopyWithImpl<$Res>
    implements $UserProfileCopyWith<$Res> {
  _$UserProfileCopyWithImpl(this._self, this._then);

  final UserProfile _self;
  final $Res Function(UserProfile) _then;

/// Create a copy of UserProfile
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? email = null,Object? name = freezed,}) {
  return _then(UserProfile(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,email: null == email ? _self.email : email // ignore: cast_nullable_to_non_nullable
as String,name: freezed == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}

}


/// Adds pattern-matching-related methods to [UserProfile].
extension UserProfilePatterns on UserProfile {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _UserProfile value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _UserProfile() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _UserProfile value)  $default,){
final _that = this;
switch (_that) {
case _UserProfile():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _UserProfile value)?  $default,){
final _that = this;
switch (_that) {
case _UserProfile() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String email,  String? name)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _UserProfile() when $default != null:
return $default(_that.id,_that.email,_that.name);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String email,  String? name)  $default,) {final _that = this;
switch (_that) {
case _UserProfile():
return $default(_that.id,_that.email,_that.name);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String email,  String? name)?  $default,) {final _that = this;
switch (_that) {
case _UserProfile() when $default != null:
return $default(_that.id,_that.email,_that.name);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _UserProfile implements UserProfile {
  const _UserProfile({required this.id, required this.email, this.name});
  factory _UserProfile.fromJson(Map<String, dynamic> json) => _$UserProfileFromJson(json);

@override final  String id;
@override final  String email;
@override final  String? name;

/// Create a copy of UserProfile
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$UserProfileCopyWith<_UserProfile> get copyWith => __$UserProfileCopyWithImpl<_UserProfile>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$UserProfileToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _UserProfile&&(identical(other.id, id) || other.id == id)&&(identical(other.email, email) || other.email == email)&&(identical(other.name, name) || other.name == name));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,email,name);
}

@override
String toString() {
    return 'UserProfile(id: $id, email: $email, name: $name)';
}


}

/// @nodoc
abstract mixin class _$UserProfileCopyWith<$Res> implements $UserProfileCopyWith<$Res> {
  factory _$UserProfileCopyWith(_UserProfile value, $Res Function(_UserProfile) _then) = __$UserProfileCopyWithImpl;
@override @useResult
$Res call({
 String id, String email, String? name
});




}
/// @nodoc
class __$UserProfileCopyWithImpl<$Res>
    implements _$UserProfileCopyWith<$Res> {
  __$UserProfileCopyWithImpl(this._self, this._then);

  final _UserProfile _self;
  final $Res Function(_UserProfile) _then;

/// Create a copy of UserProfile
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? email = null,Object? name = freezed,}) {
  return _then(_UserProfile(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,email: null == email ? _self.email : email // ignore: cast_nullable_to_non_nullable
as String,name: freezed == name ? _self.name : name // ignore: cast_nullable_to_non_nullable
as String?,
  ));
}


}


/// @nodoc
mixin _$AuthSession {

 String get token; String get expiresAt; UserProfile get user;
/// Create a copy of AuthSession
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AuthSessionCopyWith<AuthSession> get copyWith => _$AuthSessionCopyWithImpl<AuthSession>(this as AuthSession, _$identity);

  /// Serializes this AuthSession to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AuthSession;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AuthSession&&(identical(other.token, _this.token) || other.token == _this.token)&&(identical(other.expiresAt, _this.expiresAt) || other.expiresAt == _this.expiresAt)&&(identical(other.user, _this.user) || other.user == _this.user));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AuthSession;
  return Object.hash(runtimeType,_this.token,_this.expiresAt,_this.user);
}

@override
String toString() {
  final _this = this as AuthSession;
  return 'AuthSession(token: ${_this.token}, expiresAt: ${_this.expiresAt}, user: ${_this.user})';
}


}

/// @nodoc
abstract mixin class $AuthSessionCopyWith<$Res>  {
  factory $AuthSessionCopyWith(AuthSession value, $Res Function(AuthSession) _then) = _$AuthSessionCopyWithImpl;
@useResult
$Res call({
 String token, String expiresAt, UserProfile user
});


$UserProfileCopyWith<$Res> get user;

}
/// @nodoc
class _$AuthSessionCopyWithImpl<$Res>
    implements $AuthSessionCopyWith<$Res> {
  _$AuthSessionCopyWithImpl(this._self, this._then);

  final AuthSession _self;
  final $Res Function(AuthSession) _then;

/// Create a copy of AuthSession
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? token = null,Object? expiresAt = null,Object? user = null,}) {
  return _then(AuthSession(
token: null == token ? _self.token : token // ignore: cast_nullable_to_non_nullable
as String,expiresAt: null == expiresAt ? _self.expiresAt : expiresAt // ignore: cast_nullable_to_non_nullable
as String,user: null == user ? _self.user : user // ignore: cast_nullable_to_non_nullable
as UserProfile,
  ));
}
/// Create a copy of AuthSession
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$UserProfileCopyWith<$Res> get user {
  
  return $UserProfileCopyWith<$Res>(_self.user, (value) {
    return _then(_self.copyWith(user: value));
  });
}
}


/// Adds pattern-matching-related methods to [AuthSession].
extension AuthSessionPatterns on AuthSession {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AuthSession value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AuthSession() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AuthSession value)  $default,){
final _that = this;
switch (_that) {
case _AuthSession():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AuthSession value)?  $default,){
final _that = this;
switch (_that) {
case _AuthSession() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String token,  String expiresAt,  UserProfile user)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AuthSession() when $default != null:
return $default(_that.token,_that.expiresAt,_that.user);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String token,  String expiresAt,  UserProfile user)  $default,) {final _that = this;
switch (_that) {
case _AuthSession():
return $default(_that.token,_that.expiresAt,_that.user);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String token,  String expiresAt,  UserProfile user)?  $default,) {final _that = this;
switch (_that) {
case _AuthSession() when $default != null:
return $default(_that.token,_that.expiresAt,_that.user);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AuthSession implements AuthSession {
  const _AuthSession({required this.token, required this.expiresAt, required this.user});
  factory _AuthSession.fromJson(Map<String, dynamic> json) => _$AuthSessionFromJson(json);

@override final  String token;
@override final  String expiresAt;
@override final  UserProfile user;

/// Create a copy of AuthSession
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AuthSessionCopyWith<_AuthSession> get copyWith => __$AuthSessionCopyWithImpl<_AuthSession>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AuthSessionToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AuthSession&&(identical(other.token, token) || other.token == token)&&(identical(other.expiresAt, expiresAt) || other.expiresAt == expiresAt)&&(identical(other.user, user) || other.user == user));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,token,expiresAt,user);
}

@override
String toString() {
    return 'AuthSession(token: $token, expiresAt: $expiresAt, user: $user)';
}


}

/// @nodoc
abstract mixin class _$AuthSessionCopyWith<$Res> implements $AuthSessionCopyWith<$Res> {
  factory _$AuthSessionCopyWith(_AuthSession value, $Res Function(_AuthSession) _then) = __$AuthSessionCopyWithImpl;
@override @useResult
$Res call({
 String token, String expiresAt, UserProfile user
});


@override $UserProfileCopyWith<$Res> get user;

}
/// @nodoc
class __$AuthSessionCopyWithImpl<$Res>
    implements _$AuthSessionCopyWith<$Res> {
  __$AuthSessionCopyWithImpl(this._self, this._then);

  final _AuthSession _self;
  final $Res Function(_AuthSession) _then;

/// Create a copy of AuthSession
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? token = null,Object? expiresAt = null,Object? user = null,}) {
  return _then(_AuthSession(
token: null == token ? _self.token : token // ignore: cast_nullable_to_non_nullable
as String,expiresAt: null == expiresAt ? _self.expiresAt : expiresAt // ignore: cast_nullable_to_non_nullable
as String,user: null == user ? _self.user : user // ignore: cast_nullable_to_non_nullable
as UserProfile,
  ));
}

/// Create a copy of AuthSession
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$UserProfileCopyWith<$Res> get user {
  
  return $UserProfileCopyWith<$Res>(_self.user, (value) {
    return _then(_self.copyWith(user: value));
  });
}
}


/// @nodoc
mixin _$CodeLookup {

 String get title; String get explanation; String get sourceUrl; String? get jurisdiction; String get verificationHint;
/// Create a copy of CodeLookup
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$CodeLookupCopyWith<CodeLookup> get copyWith => _$CodeLookupCopyWithImpl<CodeLookup>(this as CodeLookup, _$identity);

  /// Serializes this CodeLookup to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as CodeLookup;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is CodeLookup&&(identical(other.title, _this.title) || other.title == _this.title)&&(identical(other.explanation, _this.explanation) || other.explanation == _this.explanation)&&(identical(other.sourceUrl, _this.sourceUrl) || other.sourceUrl == _this.sourceUrl)&&(identical(other.jurisdiction, _this.jurisdiction) || other.jurisdiction == _this.jurisdiction)&&(identical(other.verificationHint, _this.verificationHint) || other.verificationHint == _this.verificationHint));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as CodeLookup;
  return Object.hash(runtimeType,_this.title,_this.explanation,_this.sourceUrl,_this.jurisdiction,_this.verificationHint);
}

@override
String toString() {
  final _this = this as CodeLookup;
  return 'CodeLookup(title: ${_this.title}, explanation: ${_this.explanation}, sourceUrl: ${_this.sourceUrl}, jurisdiction: ${_this.jurisdiction}, verificationHint: ${_this.verificationHint})';
}


}

/// @nodoc
abstract mixin class $CodeLookupCopyWith<$Res>  {
  factory $CodeLookupCopyWith(CodeLookup value, $Res Function(CodeLookup) _then) = _$CodeLookupCopyWithImpl;
@useResult
$Res call({
 String title, String explanation, String sourceUrl, String? jurisdiction, String verificationHint
});




}
/// @nodoc
class _$CodeLookupCopyWithImpl<$Res>
    implements $CodeLookupCopyWith<$Res> {
  _$CodeLookupCopyWithImpl(this._self, this._then);

  final CodeLookup _self;
  final $Res Function(CodeLookup) _then;

/// Create a copy of CodeLookup
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? title = null,Object? explanation = null,Object? sourceUrl = null,Object? jurisdiction = freezed,Object? verificationHint = null,}) {
  return _then(CodeLookup(
title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,explanation: null == explanation ? _self.explanation : explanation // ignore: cast_nullable_to_non_nullable
as String,sourceUrl: null == sourceUrl ? _self.sourceUrl : sourceUrl // ignore: cast_nullable_to_non_nullable
as String,jurisdiction: freezed == jurisdiction ? _self.jurisdiction : jurisdiction // ignore: cast_nullable_to_non_nullable
as String?,verificationHint: null == verificationHint ? _self.verificationHint : verificationHint // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [CodeLookup].
extension CodeLookupPatterns on CodeLookup {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _CodeLookup value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _CodeLookup() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _CodeLookup value)  $default,){
final _that = this;
switch (_that) {
case _CodeLookup():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _CodeLookup value)?  $default,){
final _that = this;
switch (_that) {
case _CodeLookup() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String title,  String explanation,  String sourceUrl,  String? jurisdiction,  String verificationHint)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _CodeLookup() when $default != null:
return $default(_that.title,_that.explanation,_that.sourceUrl,_that.jurisdiction,_that.verificationHint);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String title,  String explanation,  String sourceUrl,  String? jurisdiction,  String verificationHint)  $default,) {final _that = this;
switch (_that) {
case _CodeLookup():
return $default(_that.title,_that.explanation,_that.sourceUrl,_that.jurisdiction,_that.verificationHint);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String title,  String explanation,  String sourceUrl,  String? jurisdiction,  String verificationHint)?  $default,) {final _that = this;
switch (_that) {
case _CodeLookup() when $default != null:
return $default(_that.title,_that.explanation,_that.sourceUrl,_that.jurisdiction,_that.verificationHint);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _CodeLookup implements CodeLookup {
  const _CodeLookup({required this.title, required this.explanation, required this.sourceUrl, this.jurisdiction, required this.verificationHint});
  factory _CodeLookup.fromJson(Map<String, dynamic> json) => _$CodeLookupFromJson(json);

@override final  String title;
@override final  String explanation;
@override final  String sourceUrl;
@override final  String? jurisdiction;
@override final  String verificationHint;

/// Create a copy of CodeLookup
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$CodeLookupCopyWith<_CodeLookup> get copyWith => __$CodeLookupCopyWithImpl<_CodeLookup>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$CodeLookupToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _CodeLookup&&(identical(other.title, title) || other.title == title)&&(identical(other.explanation, explanation) || other.explanation == explanation)&&(identical(other.sourceUrl, sourceUrl) || other.sourceUrl == sourceUrl)&&(identical(other.jurisdiction, jurisdiction) || other.jurisdiction == jurisdiction)&&(identical(other.verificationHint, verificationHint) || other.verificationHint == verificationHint));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,title,explanation,sourceUrl,jurisdiction,verificationHint);
}

@override
String toString() {
    return 'CodeLookup(title: $title, explanation: $explanation, sourceUrl: $sourceUrl, jurisdiction: $jurisdiction, verificationHint: $verificationHint)';
}


}

/// @nodoc
abstract mixin class _$CodeLookupCopyWith<$Res> implements $CodeLookupCopyWith<$Res> {
  factory _$CodeLookupCopyWith(_CodeLookup value, $Res Function(_CodeLookup) _then) = __$CodeLookupCopyWithImpl;
@override @useResult
$Res call({
 String title, String explanation, String sourceUrl, String? jurisdiction, String verificationHint
});




}
/// @nodoc
class __$CodeLookupCopyWithImpl<$Res>
    implements _$CodeLookupCopyWith<$Res> {
  __$CodeLookupCopyWithImpl(this._self, this._then);

  final _CodeLookup _self;
  final $Res Function(_CodeLookup) _then;

/// Create a copy of CodeLookup
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? title = null,Object? explanation = null,Object? sourceUrl = null,Object? jurisdiction = freezed,Object? verificationHint = null,}) {
  return _then(_CodeLookup(
title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,explanation: null == explanation ? _self.explanation : explanation // ignore: cast_nullable_to_non_nullable
as String,sourceUrl: null == sourceUrl ? _self.sourceUrl : sourceUrl // ignore: cast_nullable_to_non_nullable
as String,jurisdiction: freezed == jurisdiction ? _self.jurisdiction : jurisdiction // ignore: cast_nullable_to_non_nullable
as String?,verificationHint: null == verificationHint ? _self.verificationHint : verificationHint // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$CodeReference {

 String get code; String get source; CodeLookup? get reference;
/// Create a copy of CodeReference
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$CodeReferenceCopyWith<CodeReference> get copyWith => _$CodeReferenceCopyWithImpl<CodeReference>(this as CodeReference, _$identity);

  /// Serializes this CodeReference to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as CodeReference;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is CodeReference&&(identical(other.code, _this.code) || other.code == _this.code)&&(identical(other.source, _this.source) || other.source == _this.source)&&(identical(other.reference, _this.reference) || other.reference == _this.reference));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as CodeReference;
  return Object.hash(runtimeType,_this.code,_this.source,_this.reference);
}

@override
String toString() {
  final _this = this as CodeReference;
  return 'CodeReference(code: ${_this.code}, source: ${_this.source}, reference: ${_this.reference})';
}


}

/// @nodoc
abstract mixin class $CodeReferenceCopyWith<$Res>  {
  factory $CodeReferenceCopyWith(CodeReference value, $Res Function(CodeReference) _then) = _$CodeReferenceCopyWithImpl;
@useResult
$Res call({
 String code, String source, CodeLookup? reference
});


$CodeLookupCopyWith<$Res>? get reference;

}
/// @nodoc
class _$CodeReferenceCopyWithImpl<$Res>
    implements $CodeReferenceCopyWith<$Res> {
  _$CodeReferenceCopyWithImpl(this._self, this._then);

  final CodeReference _self;
  final $Res Function(CodeReference) _then;

/// Create a copy of CodeReference
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? code = null,Object? source = null,Object? reference = freezed,}) {
  return _then(CodeReference(
code: null == code ? _self.code : code // ignore: cast_nullable_to_non_nullable
as String,source: null == source ? _self.source : source // ignore: cast_nullable_to_non_nullable
as String,reference: freezed == reference ? _self.reference : reference // ignore: cast_nullable_to_non_nullable
as CodeLookup?,
  ));
}
/// Create a copy of CodeReference
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$CodeLookupCopyWith<$Res>? get reference {
    if (_self.reference == null) {
    return null;
  }

  return $CodeLookupCopyWith<$Res>(_self.reference!, (value) {
    return _then(_self.copyWith(reference: value));
  });
}
}


/// Adds pattern-matching-related methods to [CodeReference].
extension CodeReferencePatterns on CodeReference {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _CodeReference value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _CodeReference() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _CodeReference value)  $default,){
final _that = this;
switch (_that) {
case _CodeReference():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _CodeReference value)?  $default,){
final _that = this;
switch (_that) {
case _CodeReference() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String code,  String source,  CodeLookup? reference)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _CodeReference() when $default != null:
return $default(_that.code,_that.source,_that.reference);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String code,  String source,  CodeLookup? reference)  $default,) {final _that = this;
switch (_that) {
case _CodeReference():
return $default(_that.code,_that.source,_that.reference);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String code,  String source,  CodeLookup? reference)?  $default,) {final _that = this;
switch (_that) {
case _CodeReference() when $default != null:
return $default(_that.code,_that.source,_that.reference);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _CodeReference implements CodeReference {
  const _CodeReference({required this.code, required this.source, this.reference});
  factory _CodeReference.fromJson(Map<String, dynamic> json) => _$CodeReferenceFromJson(json);

@override final  String code;
@override final  String source;
@override final  CodeLookup? reference;

/// Create a copy of CodeReference
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$CodeReferenceCopyWith<_CodeReference> get copyWith => __$CodeReferenceCopyWithImpl<_CodeReference>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$CodeReferenceToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _CodeReference&&(identical(other.code, code) || other.code == code)&&(identical(other.source, source) || other.source == source)&&(identical(other.reference, reference) || other.reference == reference));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,code,source,reference);
}

@override
String toString() {
    return 'CodeReference(code: $code, source: $source, reference: $reference)';
}


}

/// @nodoc
abstract mixin class _$CodeReferenceCopyWith<$Res> implements $CodeReferenceCopyWith<$Res> {
  factory _$CodeReferenceCopyWith(_CodeReference value, $Res Function(_CodeReference) _then) = __$CodeReferenceCopyWithImpl;
@override @useResult
$Res call({
 String code, String source, CodeLookup? reference
});


@override $CodeLookupCopyWith<$Res>? get reference;

}
/// @nodoc
class __$CodeReferenceCopyWithImpl<$Res>
    implements _$CodeReferenceCopyWith<$Res> {
  __$CodeReferenceCopyWithImpl(this._self, this._then);

  final _CodeReference _self;
  final $Res Function(_CodeReference) _then;

/// Create a copy of CodeReference
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? code = null,Object? source = null,Object? reference = freezed,}) {
  return _then(_CodeReference(
code: null == code ? _self.code : code // ignore: cast_nullable_to_non_nullable
as String,source: null == source ? _self.source : source // ignore: cast_nullable_to_non_nullable
as String,reference: freezed == reference ? _self.reference : reference // ignore: cast_nullable_to_non_nullable
as CodeLookup?,
  ));
}

/// Create a copy of CodeReference
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$CodeLookupCopyWith<$Res>? get reference {
    if (_self.reference == null) {
    return null;
  }

  return $CodeLookupCopyWith<$Res>(_self.reference!, (value) {
    return _then(_self.copyWith(reference: value));
  });
}
}


/// @nodoc
mixin _$AnalysisSummary {

 String get title; String get explanation; String get source; int? get amountCents; Confidence get confidence; List<CodeReference> get codes;
/// Create a copy of AnalysisSummary
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AnalysisSummaryCopyWith<AnalysisSummary> get copyWith => _$AnalysisSummaryCopyWithImpl<AnalysisSummary>(this as AnalysisSummary, _$identity);

  /// Serializes this AnalysisSummary to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AnalysisSummary;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AnalysisSummary&&(identical(other.title, _this.title) || other.title == _this.title)&&(identical(other.explanation, _this.explanation) || other.explanation == _this.explanation)&&(identical(other.source, _this.source) || other.source == _this.source)&&(identical(other.amountCents, _this.amountCents) || other.amountCents == _this.amountCents)&&(identical(other.confidence, _this.confidence) || other.confidence == _this.confidence)&&const DeepCollectionEquality().equals(other.codes, _this.codes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AnalysisSummary;
  return Object.hash(runtimeType,_this.title,_this.explanation,_this.source,_this.amountCents,_this.confidence,const DeepCollectionEquality().hash(_this.codes));
}

@override
String toString() {
  final _this = this as AnalysisSummary;
  return 'AnalysisSummary(title: ${_this.title}, explanation: ${_this.explanation}, source: ${_this.source}, amountCents: ${_this.amountCents}, confidence: ${_this.confidence}, codes: ${_this.codes})';
}


}

/// @nodoc
abstract mixin class $AnalysisSummaryCopyWith<$Res>  {
  factory $AnalysisSummaryCopyWith(AnalysisSummary value, $Res Function(AnalysisSummary) _then) = _$AnalysisSummaryCopyWithImpl;
@useResult
$Res call({
 String title, String explanation, String source, int? amountCents, Confidence confidence, List<CodeReference> codes
});




}
/// @nodoc
class _$AnalysisSummaryCopyWithImpl<$Res>
    implements $AnalysisSummaryCopyWith<$Res> {
  _$AnalysisSummaryCopyWithImpl(this._self, this._then);

  final AnalysisSummary _self;
  final $Res Function(AnalysisSummary) _then;

/// Create a copy of AnalysisSummary
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? title = null,Object? explanation = null,Object? source = null,Object? amountCents = freezed,Object? confidence = null,Object? codes = null,}) {
  return _then(AnalysisSummary(
title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,explanation: null == explanation ? _self.explanation : explanation // ignore: cast_nullable_to_non_nullable
as String,source: null == source ? _self.source : source // ignore: cast_nullable_to_non_nullable
as String,amountCents: freezed == amountCents ? _self.amountCents : amountCents // ignore: cast_nullable_to_non_nullable
as int?,confidence: null == confidence ? _self.confidence : confidence // ignore: cast_nullable_to_non_nullable
as Confidence,codes: null == codes ? _self.codes : codes // ignore: cast_nullable_to_non_nullable
as List<CodeReference>,
  ));
}

}


/// Adds pattern-matching-related methods to [AnalysisSummary].
extension AnalysisSummaryPatterns on AnalysisSummary {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AnalysisSummary value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AnalysisSummary() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AnalysisSummary value)  $default,){
final _that = this;
switch (_that) {
case _AnalysisSummary():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AnalysisSummary value)?  $default,){
final _that = this;
switch (_that) {
case _AnalysisSummary() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String title,  String explanation,  String source,  int? amountCents,  Confidence confidence,  List<CodeReference> codes)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AnalysisSummary() when $default != null:
return $default(_that.title,_that.explanation,_that.source,_that.amountCents,_that.confidence,_that.codes);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String title,  String explanation,  String source,  int? amountCents,  Confidence confidence,  List<CodeReference> codes)  $default,) {final _that = this;
switch (_that) {
case _AnalysisSummary():
return $default(_that.title,_that.explanation,_that.source,_that.amountCents,_that.confidence,_that.codes);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String title,  String explanation,  String source,  int? amountCents,  Confidence confidence,  List<CodeReference> codes)?  $default,) {final _that = this;
switch (_that) {
case _AnalysisSummary() when $default != null:
return $default(_that.title,_that.explanation,_that.source,_that.amountCents,_that.confidence,_that.codes);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AnalysisSummary implements AnalysisSummary {
  const _AnalysisSummary({required this.title, required this.explanation, required this.source, this.amountCents, required this.confidence,  List<CodeReference> codes = const <CodeReference>[]}): _codes = codes;
  factory _AnalysisSummary.fromJson(Map<String, dynamic> json) => _$AnalysisSummaryFromJson(json);

@override final  String title;
@override final  String explanation;
@override final  String source;
@override final  int? amountCents;
@override final  Confidence confidence;
 final  List<CodeReference> _codes;
@override@JsonKey() List<CodeReference> get codes {
  if (_codes is EqualUnmodifiableListView) return _codes;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_codes);
}


/// Create a copy of AnalysisSummary
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AnalysisSummaryCopyWith<_AnalysisSummary> get copyWith => __$AnalysisSummaryCopyWithImpl<_AnalysisSummary>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AnalysisSummaryToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AnalysisSummary&&(identical(other.title, title) || other.title == title)&&(identical(other.explanation, explanation) || other.explanation == explanation)&&(identical(other.source, source) || other.source == source)&&(identical(other.amountCents, amountCents) || other.amountCents == amountCents)&&(identical(other.confidence, confidence) || other.confidence == confidence)&&const DeepCollectionEquality().equals(other.codes, _codes));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,title,explanation,source,amountCents,confidence,const DeepCollectionEquality().hash(_codes));
}

@override
String toString() {
    return 'AnalysisSummary(title: $title, explanation: $explanation, source: $source, amountCents: $amountCents, confidence: $confidence, codes: $codes)';
}


}

/// @nodoc
abstract mixin class _$AnalysisSummaryCopyWith<$Res> implements $AnalysisSummaryCopyWith<$Res> {
  factory _$AnalysisSummaryCopyWith(_AnalysisSummary value, $Res Function(_AnalysisSummary) _then) = __$AnalysisSummaryCopyWithImpl;
@override @useResult
$Res call({
 String title, String explanation, String source, int? amountCents, Confidence confidence, List<CodeReference> codes
});




}
/// @nodoc
class __$AnalysisSummaryCopyWithImpl<$Res>
    implements _$AnalysisSummaryCopyWith<$Res> {
  __$AnalysisSummaryCopyWithImpl(this._self, this._then);

  final _AnalysisSummary _self;
  final $Res Function(_AnalysisSummary) _then;

/// Create a copy of AnalysisSummary
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? title = null,Object? explanation = null,Object? source = null,Object? amountCents = freezed,Object? confidence = null,Object? codes = null,}) {
  return _then(_AnalysisSummary(
title: null == title ? _self.title : title // ignore: cast_nullable_to_non_nullable
as String,explanation: null == explanation ? _self.explanation : explanation // ignore: cast_nullable_to_non_nullable
as String,source: null == source ? _self.source : source // ignore: cast_nullable_to_non_nullable
as String,amountCents: freezed == amountCents ? _self.amountCents : amountCents // ignore: cast_nullable_to_non_nullable
as int?,confidence: null == confidence ? _self.confidence : confidence // ignore: cast_nullable_to_non_nullable
as Confidence,codes: null == codes ? _self._codes : codes // ignore: cast_nullable_to_non_nullable
as List<CodeReference>,
  ));
}


}


/// @nodoc
mixin _$AnalysisDeadline {

 String get label; String? get date; int? get daysLeft; String? get derivation; String get source;
/// Create a copy of AnalysisDeadline
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AnalysisDeadlineCopyWith<AnalysisDeadline> get copyWith => _$AnalysisDeadlineCopyWithImpl<AnalysisDeadline>(this as AnalysisDeadline, _$identity);

  /// Serializes this AnalysisDeadline to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AnalysisDeadline;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AnalysisDeadline&&(identical(other.label, _this.label) || other.label == _this.label)&&(identical(other.date, _this.date) || other.date == _this.date)&&(identical(other.daysLeft, _this.daysLeft) || other.daysLeft == _this.daysLeft)&&(identical(other.derivation, _this.derivation) || other.derivation == _this.derivation)&&(identical(other.source, _this.source) || other.source == _this.source));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AnalysisDeadline;
  return Object.hash(runtimeType,_this.label,_this.date,_this.daysLeft,_this.derivation,_this.source);
}

@override
String toString() {
  final _this = this as AnalysisDeadline;
  return 'AnalysisDeadline(label: ${_this.label}, date: ${_this.date}, daysLeft: ${_this.daysLeft}, derivation: ${_this.derivation}, source: ${_this.source})';
}


}

/// @nodoc
abstract mixin class $AnalysisDeadlineCopyWith<$Res>  {
  factory $AnalysisDeadlineCopyWith(AnalysisDeadline value, $Res Function(AnalysisDeadline) _then) = _$AnalysisDeadlineCopyWithImpl;
@useResult
$Res call({
 String label, String? date, int? daysLeft, String? derivation, String source
});




}
/// @nodoc
class _$AnalysisDeadlineCopyWithImpl<$Res>
    implements $AnalysisDeadlineCopyWith<$Res> {
  _$AnalysisDeadlineCopyWithImpl(this._self, this._then);

  final AnalysisDeadline _self;
  final $Res Function(AnalysisDeadline) _then;

/// Create a copy of AnalysisDeadline
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? label = null,Object? date = freezed,Object? daysLeft = freezed,Object? derivation = freezed,Object? source = null,}) {
  return _then(AnalysisDeadline(
label: null == label ? _self.label : label // ignore: cast_nullable_to_non_nullable
as String,date: freezed == date ? _self.date : date // ignore: cast_nullable_to_non_nullable
as String?,daysLeft: freezed == daysLeft ? _self.daysLeft : daysLeft // ignore: cast_nullable_to_non_nullable
as int?,derivation: freezed == derivation ? _self.derivation : derivation // ignore: cast_nullable_to_non_nullable
as String?,source: null == source ? _self.source : source // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [AnalysisDeadline].
extension AnalysisDeadlinePatterns on AnalysisDeadline {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AnalysisDeadline value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AnalysisDeadline() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AnalysisDeadline value)  $default,){
final _that = this;
switch (_that) {
case _AnalysisDeadline():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AnalysisDeadline value)?  $default,){
final _that = this;
switch (_that) {
case _AnalysisDeadline() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String label,  String? date,  int? daysLeft,  String? derivation,  String source)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AnalysisDeadline() when $default != null:
return $default(_that.label,_that.date,_that.daysLeft,_that.derivation,_that.source);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String label,  String? date,  int? daysLeft,  String? derivation,  String source)  $default,) {final _that = this;
switch (_that) {
case _AnalysisDeadline():
return $default(_that.label,_that.date,_that.daysLeft,_that.derivation,_that.source);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String label,  String? date,  int? daysLeft,  String? derivation,  String source)?  $default,) {final _that = this;
switch (_that) {
case _AnalysisDeadline() when $default != null:
return $default(_that.label,_that.date,_that.daysLeft,_that.derivation,_that.source);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AnalysisDeadline implements AnalysisDeadline {
  const _AnalysisDeadline({required this.label, this.date, this.daysLeft, this.derivation, required this.source});
  factory _AnalysisDeadline.fromJson(Map<String, dynamic> json) => _$AnalysisDeadlineFromJson(json);

@override final  String label;
@override final  String? date;
@override final  int? daysLeft;
@override final  String? derivation;
@override final  String source;

/// Create a copy of AnalysisDeadline
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AnalysisDeadlineCopyWith<_AnalysisDeadline> get copyWith => __$AnalysisDeadlineCopyWithImpl<_AnalysisDeadline>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AnalysisDeadlineToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AnalysisDeadline&&(identical(other.label, label) || other.label == label)&&(identical(other.date, date) || other.date == date)&&(identical(other.daysLeft, daysLeft) || other.daysLeft == daysLeft)&&(identical(other.derivation, derivation) || other.derivation == derivation)&&(identical(other.source, source) || other.source == source));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,label,date,daysLeft,derivation,source);
}

@override
String toString() {
    return 'AnalysisDeadline(label: $label, date: $date, daysLeft: $daysLeft, derivation: $derivation, source: $source)';
}


}

/// @nodoc
abstract mixin class _$AnalysisDeadlineCopyWith<$Res> implements $AnalysisDeadlineCopyWith<$Res> {
  factory _$AnalysisDeadlineCopyWith(_AnalysisDeadline value, $Res Function(_AnalysisDeadline) _then) = __$AnalysisDeadlineCopyWithImpl;
@override @useResult
$Res call({
 String label, String? date, int? daysLeft, String? derivation, String source
});




}
/// @nodoc
class __$AnalysisDeadlineCopyWithImpl<$Res>
    implements _$AnalysisDeadlineCopyWith<$Res> {
  __$AnalysisDeadlineCopyWithImpl(this._self, this._then);

  final _AnalysisDeadline _self;
  final $Res Function(_AnalysisDeadline) _then;

/// Create a copy of AnalysisDeadline
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? label = null,Object? date = freezed,Object? daysLeft = freezed,Object? derivation = freezed,Object? source = null,}) {
  return _then(_AnalysisDeadline(
label: null == label ? _self.label : label // ignore: cast_nullable_to_non_nullable
as String,date: freezed == date ? _self.date : date // ignore: cast_nullable_to_non_nullable
as String?,daysLeft: freezed == daysLeft ? _self.daysLeft : daysLeft // ignore: cast_nullable_to_non_nullable
as int?,derivation: freezed == derivation ? _self.derivation : derivation // ignore: cast_nullable_to_non_nullable
as String?,source: null == source ? _self.source : source // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$AnalysisAction {

 String get step; String get howTo; Urgency get urgency;
/// Create a copy of AnalysisAction
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AnalysisActionCopyWith<AnalysisAction> get copyWith => _$AnalysisActionCopyWithImpl<AnalysisAction>(this as AnalysisAction, _$identity);

  /// Serializes this AnalysisAction to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AnalysisAction;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AnalysisAction&&(identical(other.step, _this.step) || other.step == _this.step)&&(identical(other.howTo, _this.howTo) || other.howTo == _this.howTo)&&(identical(other.urgency, _this.urgency) || other.urgency == _this.urgency));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AnalysisAction;
  return Object.hash(runtimeType,_this.step,_this.howTo,_this.urgency);
}

@override
String toString() {
  final _this = this as AnalysisAction;
  return 'AnalysisAction(step: ${_this.step}, howTo: ${_this.howTo}, urgency: ${_this.urgency})';
}


}

/// @nodoc
abstract mixin class $AnalysisActionCopyWith<$Res>  {
  factory $AnalysisActionCopyWith(AnalysisAction value, $Res Function(AnalysisAction) _then) = _$AnalysisActionCopyWithImpl;
@useResult
$Res call({
 String step, String howTo, Urgency urgency
});




}
/// @nodoc
class _$AnalysisActionCopyWithImpl<$Res>
    implements $AnalysisActionCopyWith<$Res> {
  _$AnalysisActionCopyWithImpl(this._self, this._then);

  final AnalysisAction _self;
  final $Res Function(AnalysisAction) _then;

/// Create a copy of AnalysisAction
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? step = null,Object? howTo = null,Object? urgency = null,}) {
  return _then(AnalysisAction(
step: null == step ? _self.step : step // ignore: cast_nullable_to_non_nullable
as String,howTo: null == howTo ? _self.howTo : howTo // ignore: cast_nullable_to_non_nullable
as String,urgency: null == urgency ? _self.urgency : urgency // ignore: cast_nullable_to_non_nullable
as Urgency,
  ));
}

}


/// Adds pattern-matching-related methods to [AnalysisAction].
extension AnalysisActionPatterns on AnalysisAction {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AnalysisAction value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AnalysisAction() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AnalysisAction value)  $default,){
final _that = this;
switch (_that) {
case _AnalysisAction():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AnalysisAction value)?  $default,){
final _that = this;
switch (_that) {
case _AnalysisAction() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String step,  String howTo,  Urgency urgency)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AnalysisAction() when $default != null:
return $default(_that.step,_that.howTo,_that.urgency);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String step,  String howTo,  Urgency urgency)  $default,) {final _that = this;
switch (_that) {
case _AnalysisAction():
return $default(_that.step,_that.howTo,_that.urgency);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String step,  String howTo,  Urgency urgency)?  $default,) {final _that = this;
switch (_that) {
case _AnalysisAction() when $default != null:
return $default(_that.step,_that.howTo,_that.urgency);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AnalysisAction implements AnalysisAction {
  const _AnalysisAction({required this.step, required this.howTo, required this.urgency});
  factory _AnalysisAction.fromJson(Map<String, dynamic> json) => _$AnalysisActionFromJson(json);

@override final  String step;
@override final  String howTo;
@override final  Urgency urgency;

/// Create a copy of AnalysisAction
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AnalysisActionCopyWith<_AnalysisAction> get copyWith => __$AnalysisActionCopyWithImpl<_AnalysisAction>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AnalysisActionToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AnalysisAction&&(identical(other.step, step) || other.step == step)&&(identical(other.howTo, howTo) || other.howTo == howTo)&&(identical(other.urgency, urgency) || other.urgency == urgency));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,step,howTo,urgency);
}

@override
String toString() {
    return 'AnalysisAction(step: $step, howTo: $howTo, urgency: $urgency)';
}


}

/// @nodoc
abstract mixin class _$AnalysisActionCopyWith<$Res> implements $AnalysisActionCopyWith<$Res> {
  factory _$AnalysisActionCopyWith(_AnalysisAction value, $Res Function(_AnalysisAction) _then) = __$AnalysisActionCopyWithImpl;
@override @useResult
$Res call({
 String step, String howTo, Urgency urgency
});




}
/// @nodoc
class __$AnalysisActionCopyWithImpl<$Res>
    implements _$AnalysisActionCopyWith<$Res> {
  __$AnalysisActionCopyWithImpl(this._self, this._then);

  final _AnalysisAction _self;
  final $Res Function(_AnalysisAction) _then;

/// Create a copy of AnalysisAction
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? step = null,Object? howTo = null,Object? urgency = null,}) {
  return _then(_AnalysisAction(
step: null == step ? _self.step : step // ignore: cast_nullable_to_non_nullable
as String,howTo: null == howTo ? _self.howTo : howTo // ignore: cast_nullable_to_non_nullable
as String,urgency: null == urgency ? _self.urgency : urgency // ignore: cast_nullable_to_non_nullable
as Urgency,
  ));
}


}


/// @nodoc
mixin _$AnalysisReply {

 String get scenario; String get draftText;
/// Create a copy of AnalysisReply
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AnalysisReplyCopyWith<AnalysisReply> get copyWith => _$AnalysisReplyCopyWithImpl<AnalysisReply>(this as AnalysisReply, _$identity);

  /// Serializes this AnalysisReply to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as AnalysisReply;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is AnalysisReply&&(identical(other.scenario, _this.scenario) || other.scenario == _this.scenario)&&(identical(other.draftText, _this.draftText) || other.draftText == _this.draftText));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as AnalysisReply;
  return Object.hash(runtimeType,_this.scenario,_this.draftText);
}

@override
String toString() {
  final _this = this as AnalysisReply;
  return 'AnalysisReply(scenario: ${_this.scenario}, draftText: ${_this.draftText})';
}


}

/// @nodoc
abstract mixin class $AnalysisReplyCopyWith<$Res>  {
  factory $AnalysisReplyCopyWith(AnalysisReply value, $Res Function(AnalysisReply) _then) = _$AnalysisReplyCopyWithImpl;
@useResult
$Res call({
 String scenario, String draftText
});




}
/// @nodoc
class _$AnalysisReplyCopyWithImpl<$Res>
    implements $AnalysisReplyCopyWith<$Res> {
  _$AnalysisReplyCopyWithImpl(this._self, this._then);

  final AnalysisReply _self;
  final $Res Function(AnalysisReply) _then;

/// Create a copy of AnalysisReply
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? scenario = null,Object? draftText = null,}) {
  return _then(AnalysisReply(
scenario: null == scenario ? _self.scenario : scenario // ignore: cast_nullable_to_non_nullable
as String,draftText: null == draftText ? _self.draftText : draftText // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

}


/// Adds pattern-matching-related methods to [AnalysisReply].
extension AnalysisReplyPatterns on AnalysisReply {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _AnalysisReply value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _AnalysisReply() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _AnalysisReply value)  $default,){
final _that = this;
switch (_that) {
case _AnalysisReply():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _AnalysisReply value)?  $default,){
final _that = this;
switch (_that) {
case _AnalysisReply() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String scenario,  String draftText)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _AnalysisReply() when $default != null:
return $default(_that.scenario,_that.draftText);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String scenario,  String draftText)  $default,) {final _that = this;
switch (_that) {
case _AnalysisReply():
return $default(_that.scenario,_that.draftText);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String scenario,  String draftText)?  $default,) {final _that = this;
switch (_that) {
case _AnalysisReply() when $default != null:
return $default(_that.scenario,_that.draftText);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _AnalysisReply implements AnalysisReply {
  const _AnalysisReply({required this.scenario, required this.draftText});
  factory _AnalysisReply.fromJson(Map<String, dynamic> json) => _$AnalysisReplyFromJson(json);

@override final  String scenario;
@override final  String draftText;

/// Create a copy of AnalysisReply
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AnalysisReplyCopyWith<_AnalysisReply> get copyWith => __$AnalysisReplyCopyWithImpl<_AnalysisReply>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AnalysisReplyToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _AnalysisReply&&(identical(other.scenario, scenario) || other.scenario == scenario)&&(identical(other.draftText, draftText) || other.draftText == draftText));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,scenario,draftText);
}

@override
String toString() {
    return 'AnalysisReply(scenario: $scenario, draftText: $draftText)';
}


}

/// @nodoc
abstract mixin class _$AnalysisReplyCopyWith<$Res> implements $AnalysisReplyCopyWith<$Res> {
  factory _$AnalysisReplyCopyWith(_AnalysisReply value, $Res Function(_AnalysisReply) _then) = __$AnalysisReplyCopyWithImpl;
@override @useResult
$Res call({
 String scenario, String draftText
});




}
/// @nodoc
class __$AnalysisReplyCopyWithImpl<$Res>
    implements _$AnalysisReplyCopyWith<$Res> {
  __$AnalysisReplyCopyWithImpl(this._self, this._then);

  final _AnalysisReply _self;
  final $Res Function(_AnalysisReply) _then;

/// Create a copy of AnalysisReply
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? scenario = null,Object? draftText = null,}) {
  return _then(_AnalysisReply(
scenario: null == scenario ? _self.scenario : scenario // ignore: cast_nullable_to_non_nullable
as String,draftText: null == draftText ? _self.draftText : draftText // ignore: cast_nullable_to_non_nullable
as String,
  ));
}


}


/// @nodoc
mixin _$Analysis {

 String get id; String get documentId; DocumentType get documentType; AnalysisSummary get summary; List<AnalysisDeadline> get deadlines; List<AnalysisAction> get actions; List<AnalysisReply> get replies; String get model; int get inputTokens; int get outputTokens; String get createdAt;
/// Create a copy of Analysis
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$AnalysisCopyWith<Analysis> get copyWith => _$AnalysisCopyWithImpl<Analysis>(this as Analysis, _$identity);

  /// Serializes this Analysis to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as Analysis;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is Analysis&&(identical(other.id, _this.id) || other.id == _this.id)&&(identical(other.documentId, _this.documentId) || other.documentId == _this.documentId)&&(identical(other.documentType, _this.documentType) || other.documentType == _this.documentType)&&(identical(other.summary, _this.summary) || other.summary == _this.summary)&&const DeepCollectionEquality().equals(other.deadlines, _this.deadlines)&&const DeepCollectionEquality().equals(other.actions, _this.actions)&&const DeepCollectionEquality().equals(other.replies, _this.replies)&&(identical(other.model, _this.model) || other.model == _this.model)&&(identical(other.inputTokens, _this.inputTokens) || other.inputTokens == _this.inputTokens)&&(identical(other.outputTokens, _this.outputTokens) || other.outputTokens == _this.outputTokens)&&(identical(other.createdAt, _this.createdAt) || other.createdAt == _this.createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as Analysis;
  return Object.hash(runtimeType,_this.id,_this.documentId,_this.documentType,_this.summary,const DeepCollectionEquality().hash(_this.deadlines),const DeepCollectionEquality().hash(_this.actions),const DeepCollectionEquality().hash(_this.replies),_this.model,_this.inputTokens,_this.outputTokens,_this.createdAt);
}

@override
String toString() {
  final _this = this as Analysis;
  return 'Analysis(id: ${_this.id}, documentId: ${_this.documentId}, documentType: ${_this.documentType}, summary: ${_this.summary}, deadlines: ${_this.deadlines}, actions: ${_this.actions}, replies: ${_this.replies}, model: ${_this.model}, inputTokens: ${_this.inputTokens}, outputTokens: ${_this.outputTokens}, createdAt: ${_this.createdAt})';
}


}

/// @nodoc
abstract mixin class $AnalysisCopyWith<$Res>  {
  factory $AnalysisCopyWith(Analysis value, $Res Function(Analysis) _then) = _$AnalysisCopyWithImpl;
@useResult
$Res call({
 String id, String documentId, DocumentType documentType, AnalysisSummary summary, List<AnalysisDeadline> deadlines, List<AnalysisAction> actions, List<AnalysisReply> replies, String model, int inputTokens, int outputTokens, String createdAt
});


$AnalysisSummaryCopyWith<$Res> get summary;

}
/// @nodoc
class _$AnalysisCopyWithImpl<$Res>
    implements $AnalysisCopyWith<$Res> {
  _$AnalysisCopyWithImpl(this._self, this._then);

  final Analysis _self;
  final $Res Function(Analysis) _then;

/// Create a copy of Analysis
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? id = null,Object? documentId = null,Object? documentType = null,Object? summary = null,Object? deadlines = null,Object? actions = null,Object? replies = null,Object? model = null,Object? inputTokens = null,Object? outputTokens = null,Object? createdAt = null,}) {
  return _then(Analysis(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,documentId: null == documentId ? _self.documentId : documentId // ignore: cast_nullable_to_non_nullable
as String,documentType: null == documentType ? _self.documentType : documentType // ignore: cast_nullable_to_non_nullable
as DocumentType,summary: null == summary ? _self.summary : summary // ignore: cast_nullable_to_non_nullable
as AnalysisSummary,deadlines: null == deadlines ? _self.deadlines : deadlines // ignore: cast_nullable_to_non_nullable
as List<AnalysisDeadline>,actions: null == actions ? _self.actions : actions // ignore: cast_nullable_to_non_nullable
as List<AnalysisAction>,replies: null == replies ? _self.replies : replies // ignore: cast_nullable_to_non_nullable
as List<AnalysisReply>,model: null == model ? _self.model : model // ignore: cast_nullable_to_non_nullable
as String,inputTokens: null == inputTokens ? _self.inputTokens : inputTokens // ignore: cast_nullable_to_non_nullable
as int,outputTokens: null == outputTokens ? _self.outputTokens : outputTokens // ignore: cast_nullable_to_non_nullable
as int,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as String,
  ));
}
/// Create a copy of Analysis
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$AnalysisSummaryCopyWith<$Res> get summary {
  
  return $AnalysisSummaryCopyWith<$Res>(_self.summary, (value) {
    return _then(_self.copyWith(summary: value));
  });
}
}


/// Adds pattern-matching-related methods to [Analysis].
extension AnalysisPatterns on Analysis {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _Analysis value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _Analysis() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _Analysis value)  $default,){
final _that = this;
switch (_that) {
case _Analysis():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _Analysis value)?  $default,){
final _that = this;
switch (_that) {
case _Analysis() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( String id,  String documentId,  DocumentType documentType,  AnalysisSummary summary,  List<AnalysisDeadline> deadlines,  List<AnalysisAction> actions,  List<AnalysisReply> replies,  String model,  int inputTokens,  int outputTokens,  String createdAt)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _Analysis() when $default != null:
return $default(_that.id,_that.documentId,_that.documentType,_that.summary,_that.deadlines,_that.actions,_that.replies,_that.model,_that.inputTokens,_that.outputTokens,_that.createdAt);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( String id,  String documentId,  DocumentType documentType,  AnalysisSummary summary,  List<AnalysisDeadline> deadlines,  List<AnalysisAction> actions,  List<AnalysisReply> replies,  String model,  int inputTokens,  int outputTokens,  String createdAt)  $default,) {final _that = this;
switch (_that) {
case _Analysis():
return $default(_that.id,_that.documentId,_that.documentType,_that.summary,_that.deadlines,_that.actions,_that.replies,_that.model,_that.inputTokens,_that.outputTokens,_that.createdAt);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( String id,  String documentId,  DocumentType documentType,  AnalysisSummary summary,  List<AnalysisDeadline> deadlines,  List<AnalysisAction> actions,  List<AnalysisReply> replies,  String model,  int inputTokens,  int outputTokens,  String createdAt)?  $default,) {final _that = this;
switch (_that) {
case _Analysis() when $default != null:
return $default(_that.id,_that.documentId,_that.documentType,_that.summary,_that.deadlines,_that.actions,_that.replies,_that.model,_that.inputTokens,_that.outputTokens,_that.createdAt);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _Analysis implements Analysis {
  const _Analysis({required this.id, required this.documentId, required this.documentType, required this.summary, required  List<AnalysisDeadline> deadlines, required  List<AnalysisAction> actions, required  List<AnalysisReply> replies, required this.model, required this.inputTokens, required this.outputTokens, required this.createdAt}): _deadlines = deadlines,_actions = actions,_replies = replies;
  factory _Analysis.fromJson(Map<String, dynamic> json) => _$AnalysisFromJson(json);

@override final  String id;
@override final  String documentId;
@override final  DocumentType documentType;
@override final  AnalysisSummary summary;
 final  List<AnalysisDeadline> _deadlines;
@override List<AnalysisDeadline> get deadlines {
  if (_deadlines is EqualUnmodifiableListView) return _deadlines;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_deadlines);
}

 final  List<AnalysisAction> _actions;
@override List<AnalysisAction> get actions {
  if (_actions is EqualUnmodifiableListView) return _actions;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_actions);
}

 final  List<AnalysisReply> _replies;
@override List<AnalysisReply> get replies {
  if (_replies is EqualUnmodifiableListView) return _replies;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_replies);
}

@override final  String model;
@override final  int inputTokens;
@override final  int outputTokens;
@override final  String createdAt;

/// Create a copy of Analysis
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$AnalysisCopyWith<_Analysis> get copyWith => __$AnalysisCopyWithImpl<_Analysis>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$AnalysisToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _Analysis&&(identical(other.id, id) || other.id == id)&&(identical(other.documentId, documentId) || other.documentId == documentId)&&(identical(other.documentType, documentType) || other.documentType == documentType)&&(identical(other.summary, summary) || other.summary == summary)&&const DeepCollectionEquality().equals(other.deadlines, _deadlines)&&const DeepCollectionEquality().equals(other.actions, _actions)&&const DeepCollectionEquality().equals(other.replies, _replies)&&(identical(other.model, model) || other.model == model)&&(identical(other.inputTokens, inputTokens) || other.inputTokens == inputTokens)&&(identical(other.outputTokens, outputTokens) || other.outputTokens == outputTokens)&&(identical(other.createdAt, createdAt) || other.createdAt == createdAt));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,id,documentId,documentType,summary,const DeepCollectionEquality().hash(_deadlines),const DeepCollectionEquality().hash(_actions),const DeepCollectionEquality().hash(_replies),model,inputTokens,outputTokens,createdAt);
}

@override
String toString() {
    return 'Analysis(id: $id, documentId: $documentId, documentType: $documentType, summary: $summary, deadlines: $deadlines, actions: $actions, replies: $replies, model: $model, inputTokens: $inputTokens, outputTokens: $outputTokens, createdAt: $createdAt)';
}


}

/// @nodoc
abstract mixin class _$AnalysisCopyWith<$Res> implements $AnalysisCopyWith<$Res> {
  factory _$AnalysisCopyWith(_Analysis value, $Res Function(_Analysis) _then) = __$AnalysisCopyWithImpl;
@override @useResult
$Res call({
 String id, String documentId, DocumentType documentType, AnalysisSummary summary, List<AnalysisDeadline> deadlines, List<AnalysisAction> actions, List<AnalysisReply> replies, String model, int inputTokens, int outputTokens, String createdAt
});


@override $AnalysisSummaryCopyWith<$Res> get summary;

}
/// @nodoc
class __$AnalysisCopyWithImpl<$Res>
    implements _$AnalysisCopyWith<$Res> {
  __$AnalysisCopyWithImpl(this._self, this._then);

  final _Analysis _self;
  final $Res Function(_Analysis) _then;

/// Create a copy of Analysis
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? id = null,Object? documentId = null,Object? documentType = null,Object? summary = null,Object? deadlines = null,Object? actions = null,Object? replies = null,Object? model = null,Object? inputTokens = null,Object? outputTokens = null,Object? createdAt = null,}) {
  return _then(_Analysis(
id: null == id ? _self.id : id // ignore: cast_nullable_to_non_nullable
as String,documentId: null == documentId ? _self.documentId : documentId // ignore: cast_nullable_to_non_nullable
as String,documentType: null == documentType ? _self.documentType : documentType // ignore: cast_nullable_to_non_nullable
as DocumentType,summary: null == summary ? _self.summary : summary // ignore: cast_nullable_to_non_nullable
as AnalysisSummary,deadlines: null == deadlines ? _self._deadlines : deadlines // ignore: cast_nullable_to_non_nullable
as List<AnalysisDeadline>,actions: null == actions ? _self._actions : actions // ignore: cast_nullable_to_non_nullable
as List<AnalysisAction>,replies: null == replies ? _self._replies : replies // ignore: cast_nullable_to_non_nullable
as List<AnalysisReply>,model: null == model ? _self.model : model // ignore: cast_nullable_to_non_nullable
as String,inputTokens: null == inputTokens ? _self.inputTokens : inputTokens // ignore: cast_nullable_to_non_nullable
as int,outputTokens: null == outputTokens ? _self.outputTokens : outputTokens // ignore: cast_nullable_to_non_nullable
as int,createdAt: null == createdAt ? _self.createdAt : createdAt // ignore: cast_nullable_to_non_nullable
as String,
  ));
}

/// Create a copy of Analysis
/// with the given fields replaced by the non-null parameter values.
@override
@pragma('vm:prefer-inline')
$AnalysisSummaryCopyWith<$Res> get summary {
  
  return $AnalysisSummaryCopyWith<$Res>(_self.summary, (value) {
    return _then(_self.copyWith(summary: value));
  });
}
}


/// @nodoc
mixin _$UsageSummary {

 int get count; int get limit; SubscriptionPlan get plan; String get period; bool get quotaExceeded; bool get unlimited;
/// Create a copy of UsageSummary
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$UsageSummaryCopyWith<UsageSummary> get copyWith => _$UsageSummaryCopyWithImpl<UsageSummary>(this as UsageSummary, _$identity);

  /// Serializes this UsageSummary to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as UsageSummary;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is UsageSummary&&(identical(other.count, _this.count) || other.count == _this.count)&&(identical(other.limit, _this.limit) || other.limit == _this.limit)&&(identical(other.plan, _this.plan) || other.plan == _this.plan)&&(identical(other.period, _this.period) || other.period == _this.period)&&(identical(other.quotaExceeded, _this.quotaExceeded) || other.quotaExceeded == _this.quotaExceeded)&&(identical(other.unlimited, _this.unlimited) || other.unlimited == _this.unlimited));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as UsageSummary;
  return Object.hash(runtimeType,_this.count,_this.limit,_this.plan,_this.period,_this.quotaExceeded,_this.unlimited);
}

@override
String toString() {
  final _this = this as UsageSummary;
  return 'UsageSummary(count: ${_this.count}, limit: ${_this.limit}, plan: ${_this.plan}, period: ${_this.period}, quotaExceeded: ${_this.quotaExceeded}, unlimited: ${_this.unlimited})';
}


}

/// @nodoc
abstract mixin class $UsageSummaryCopyWith<$Res>  {
  factory $UsageSummaryCopyWith(UsageSummary value, $Res Function(UsageSummary) _then) = _$UsageSummaryCopyWithImpl;
@useResult
$Res call({
 int count, int limit, SubscriptionPlan plan, String period, bool quotaExceeded, bool unlimited
});




}
/// @nodoc
class _$UsageSummaryCopyWithImpl<$Res>
    implements $UsageSummaryCopyWith<$Res> {
  _$UsageSummaryCopyWithImpl(this._self, this._then);

  final UsageSummary _self;
  final $Res Function(UsageSummary) _then;

/// Create a copy of UsageSummary
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? count = null,Object? limit = null,Object? plan = null,Object? period = null,Object? quotaExceeded = null,Object? unlimited = null,}) {
  return _then(UsageSummary(
count: null == count ? _self.count : count // ignore: cast_nullable_to_non_nullable
as int,limit: null == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int,plan: null == plan ? _self.plan : plan // ignore: cast_nullable_to_non_nullable
as SubscriptionPlan,period: null == period ? _self.period : period // ignore: cast_nullable_to_non_nullable
as String,quotaExceeded: null == quotaExceeded ? _self.quotaExceeded : quotaExceeded // ignore: cast_nullable_to_non_nullable
as bool,unlimited: null == unlimited ? _self.unlimited : unlimited // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}

}


/// Adds pattern-matching-related methods to [UsageSummary].
extension UsageSummaryPatterns on UsageSummary {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _UsageSummary value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _UsageSummary() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _UsageSummary value)  $default,){
final _that = this;
switch (_that) {
case _UsageSummary():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _UsageSummary value)?  $default,){
final _that = this;
switch (_that) {
case _UsageSummary() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( int count,  int limit,  SubscriptionPlan plan,  String period,  bool quotaExceeded,  bool unlimited)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _UsageSummary() when $default != null:
return $default(_that.count,_that.limit,_that.plan,_that.period,_that.quotaExceeded,_that.unlimited);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( int count,  int limit,  SubscriptionPlan plan,  String period,  bool quotaExceeded,  bool unlimited)  $default,) {final _that = this;
switch (_that) {
case _UsageSummary():
return $default(_that.count,_that.limit,_that.plan,_that.period,_that.quotaExceeded,_that.unlimited);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( int count,  int limit,  SubscriptionPlan plan,  String period,  bool quotaExceeded,  bool unlimited)?  $default,) {final _that = this;
switch (_that) {
case _UsageSummary() when $default != null:
return $default(_that.count,_that.limit,_that.plan,_that.period,_that.quotaExceeded,_that.unlimited);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _UsageSummary implements UsageSummary {
  const _UsageSummary({required this.count, required this.limit, required this.plan, required this.period, required this.quotaExceeded, required this.unlimited});
  factory _UsageSummary.fromJson(Map<String, dynamic> json) => _$UsageSummaryFromJson(json);

@override final  int count;
@override final  int limit;
@override final  SubscriptionPlan plan;
@override final  String period;
@override final  bool quotaExceeded;
@override final  bool unlimited;

/// Create a copy of UsageSummary
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$UsageSummaryCopyWith<_UsageSummary> get copyWith => __$UsageSummaryCopyWithImpl<_UsageSummary>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$UsageSummaryToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _UsageSummary&&(identical(other.count, count) || other.count == count)&&(identical(other.limit, limit) || other.limit == limit)&&(identical(other.plan, plan) || other.plan == plan)&&(identical(other.period, period) || other.period == period)&&(identical(other.quotaExceeded, quotaExceeded) || other.quotaExceeded == quotaExceeded)&&(identical(other.unlimited, unlimited) || other.unlimited == unlimited));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,count,limit,plan,period,quotaExceeded,unlimited);
}

@override
String toString() {
    return 'UsageSummary(count: $count, limit: $limit, plan: $plan, period: $period, quotaExceeded: $quotaExceeded, unlimited: $unlimited)';
}


}

/// @nodoc
abstract mixin class _$UsageSummaryCopyWith<$Res> implements $UsageSummaryCopyWith<$Res> {
  factory _$UsageSummaryCopyWith(_UsageSummary value, $Res Function(_UsageSummary) _then) = __$UsageSummaryCopyWithImpl;
@override @useResult
$Res call({
 int count, int limit, SubscriptionPlan plan, String period, bool quotaExceeded, bool unlimited
});




}
/// @nodoc
class __$UsageSummaryCopyWithImpl<$Res>
    implements _$UsageSummaryCopyWith<$Res> {
  __$UsageSummaryCopyWithImpl(this._self, this._then);

  final _UsageSummary _self;
  final $Res Function(_UsageSummary) _then;

/// Create a copy of UsageSummary
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? count = null,Object? limit = null,Object? plan = null,Object? period = null,Object? quotaExceeded = null,Object? unlimited = null,}) {
  return _then(_UsageSummary(
count: null == count ? _self.count : count // ignore: cast_nullable_to_non_nullable
as int,limit: null == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int,plan: null == plan ? _self.plan : plan // ignore: cast_nullable_to_non_nullable
as SubscriptionPlan,period: null == period ? _self.period : period // ignore: cast_nullable_to_non_nullable
as String,quotaExceeded: null == quotaExceeded ? _self.quotaExceeded : quotaExceeded // ignore: cast_nullable_to_non_nullable
as bool,unlimited: null == unlimited ? _self.unlimited : unlimited // ignore: cast_nullable_to_non_nullable
as bool,
  ));
}


}


/// @nodoc
mixin _$HistoryPage {

 List<Analysis> get items; int get page; int get limit; int get total;
/// Create a copy of HistoryPage
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$HistoryPageCopyWith<HistoryPage> get copyWith => _$HistoryPageCopyWithImpl<HistoryPage>(this as HistoryPage, _$identity);

  /// Serializes this HistoryPage to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as HistoryPage;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is HistoryPage&&const DeepCollectionEquality().equals(other.items, _this.items)&&(identical(other.page, _this.page) || other.page == _this.page)&&(identical(other.limit, _this.limit) || other.limit == _this.limit)&&(identical(other.total, _this.total) || other.total == _this.total));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as HistoryPage;
  return Object.hash(runtimeType,const DeepCollectionEquality().hash(_this.items),_this.page,_this.limit,_this.total);
}

@override
String toString() {
  final _this = this as HistoryPage;
  return 'HistoryPage(items: ${_this.items}, page: ${_this.page}, limit: ${_this.limit}, total: ${_this.total})';
}


}

/// @nodoc
abstract mixin class $HistoryPageCopyWith<$Res>  {
  factory $HistoryPageCopyWith(HistoryPage value, $Res Function(HistoryPage) _then) = _$HistoryPageCopyWithImpl;
@useResult
$Res call({
 List<Analysis> items, int page, int limit, int total
});




}
/// @nodoc
class _$HistoryPageCopyWithImpl<$Res>
    implements $HistoryPageCopyWith<$Res> {
  _$HistoryPageCopyWithImpl(this._self, this._then);

  final HistoryPage _self;
  final $Res Function(HistoryPage) _then;

/// Create a copy of HistoryPage
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? items = null,Object? page = null,Object? limit = null,Object? total = null,}) {
  return _then(HistoryPage(
items: null == items ? _self.items : items // ignore: cast_nullable_to_non_nullable
as List<Analysis>,page: null == page ? _self.page : page // ignore: cast_nullable_to_non_nullable
as int,limit: null == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int,total: null == total ? _self.total : total // ignore: cast_nullable_to_non_nullable
as int,
  ));
}

}


/// Adds pattern-matching-related methods to [HistoryPage].
extension HistoryPagePatterns on HistoryPage {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _HistoryPage value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _HistoryPage() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _HistoryPage value)  $default,){
final _that = this;
switch (_that) {
case _HistoryPage():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _HistoryPage value)?  $default,){
final _that = this;
switch (_that) {
case _HistoryPage() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( List<Analysis> items,  int page,  int limit,  int total)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _HistoryPage() when $default != null:
return $default(_that.items,_that.page,_that.limit,_that.total);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( List<Analysis> items,  int page,  int limit,  int total)  $default,) {final _that = this;
switch (_that) {
case _HistoryPage():
return $default(_that.items,_that.page,_that.limit,_that.total);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( List<Analysis> items,  int page,  int limit,  int total)?  $default,) {final _that = this;
switch (_that) {
case _HistoryPage() when $default != null:
return $default(_that.items,_that.page,_that.limit,_that.total);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _HistoryPage implements HistoryPage {
  const _HistoryPage({required  List<Analysis> items, required this.page, required this.limit, required this.total}): _items = items;
  factory _HistoryPage.fromJson(Map<String, dynamic> json) => _$HistoryPageFromJson(json);

 final  List<Analysis> _items;
@override List<Analysis> get items {
  if (_items is EqualUnmodifiableListView) return _items;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_items);
}

@override final  int page;
@override final  int limit;
@override final  int total;

/// Create a copy of HistoryPage
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$HistoryPageCopyWith<_HistoryPage> get copyWith => __$HistoryPageCopyWithImpl<_HistoryPage>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$HistoryPageToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _HistoryPage&&const DeepCollectionEquality().equals(other.items, _items)&&(identical(other.page, page) || other.page == page)&&(identical(other.limit, limit) || other.limit == limit)&&(identical(other.total, total) || other.total == total));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,const DeepCollectionEquality().hash(_items),page,limit,total);
}

@override
String toString() {
    return 'HistoryPage(items: $items, page: $page, limit: $limit, total: $total)';
}


}

/// @nodoc
abstract mixin class _$HistoryPageCopyWith<$Res> implements $HistoryPageCopyWith<$Res> {
  factory _$HistoryPageCopyWith(_HistoryPage value, $Res Function(_HistoryPage) _then) = __$HistoryPageCopyWithImpl;
@override @useResult
$Res call({
 List<Analysis> items, int page, int limit, int total
});




}
/// @nodoc
class __$HistoryPageCopyWithImpl<$Res>
    implements _$HistoryPageCopyWith<$Res> {
  __$HistoryPageCopyWithImpl(this._self, this._then);

  final _HistoryPage _self;
  final $Res Function(_HistoryPage) _then;

/// Create a copy of HistoryPage
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? items = null,Object? page = null,Object? limit = null,Object? total = null,}) {
  return _then(_HistoryPage(
items: null == items ? _self._items : items // ignore: cast_nullable_to_non_nullable
as List<Analysis>,page: null == page ? _self.page : page // ignore: cast_nullable_to_non_nullable
as int,limit: null == limit ? _self.limit : limit // ignore: cast_nullable_to_non_nullable
as int,total: null == total ? _self.total : total // ignore: cast_nullable_to_non_nullable
as int,
  ));
}


}


/// @nodoc
mixin _$CachedHistory {

 DateTime get savedAt; List<Analysis> get items;
/// Create a copy of CachedHistory
/// with the given fields replaced by the non-null parameter values.
@JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
$CachedHistoryCopyWith<CachedHistory> get copyWith => _$CachedHistoryCopyWithImpl<CachedHistory>(this as CachedHistory, _$identity);

  /// Serializes this CachedHistory to a JSON map.
  Map<String, dynamic> toJson();


@override
bool operator ==(Object other) {
  final _this = this as CachedHistory;
  return identical(this, other) || (other.runtimeType == runtimeType&&other is CachedHistory&&(identical(other.savedAt, _this.savedAt) || other.savedAt == _this.savedAt)&&const DeepCollectionEquality().equals(other.items, _this.items));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
  final _this = this as CachedHistory;
  return Object.hash(runtimeType,_this.savedAt,const DeepCollectionEquality().hash(_this.items));
}

@override
String toString() {
  final _this = this as CachedHistory;
  return 'CachedHistory(savedAt: ${_this.savedAt}, items: ${_this.items})';
}


}

/// @nodoc
abstract mixin class $CachedHistoryCopyWith<$Res>  {
  factory $CachedHistoryCopyWith(CachedHistory value, $Res Function(CachedHistory) _then) = _$CachedHistoryCopyWithImpl;
@useResult
$Res call({
 DateTime savedAt, List<Analysis> items
});




}
/// @nodoc
class _$CachedHistoryCopyWithImpl<$Res>
    implements $CachedHistoryCopyWith<$Res> {
  _$CachedHistoryCopyWithImpl(this._self, this._then);

  final CachedHistory _self;
  final $Res Function(CachedHistory) _then;

/// Create a copy of CachedHistory
/// with the given fields replaced by the non-null parameter values.
@pragma('vm:prefer-inline') @override $Res call({Object? savedAt = null,Object? items = null,}) {
  return _then(CachedHistory(
savedAt: null == savedAt ? _self.savedAt : savedAt // ignore: cast_nullable_to_non_nullable
as DateTime,items: null == items ? _self.items : items // ignore: cast_nullable_to_non_nullable
as List<Analysis>,
  ));
}

}


/// Adds pattern-matching-related methods to [CachedHistory].
extension CachedHistoryPatterns on CachedHistory {
/// A variant of `map` that fallback to returning `orElse`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeMap<TResult extends Object?>(TResult Function( _CachedHistory value)?  $default,{required TResult orElse(),}){
final _that = this;
switch (_that) {
case _CachedHistory() when $default != null:
return $default(_that);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// Callbacks receives the raw object, upcasted.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case final Subclass2 value:
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult map<TResult extends Object?>(TResult Function( _CachedHistory value)  $default,){
final _that = this;
switch (_that) {
case _CachedHistory():
return $default(_that);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `map` that fallback to returning `null`.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case final Subclass value:
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? mapOrNull<TResult extends Object?>(TResult? Function( _CachedHistory value)?  $default,){
final _that = this;
switch (_that) {
case _CachedHistory() when $default != null:
return $default(_that);case _:
  return null;

}
}
/// A variant of `when` that fallback to an `orElse` callback.
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return orElse();
/// }
/// ```

@optionalTypeArgs TResult maybeWhen<TResult extends Object?>(TResult Function( DateTime savedAt,  List<Analysis> items)?  $default,{required TResult orElse(),}) {final _that = this;
switch (_that) {
case _CachedHistory() when $default != null:
return $default(_that.savedAt,_that.items);case _:
  return orElse();

}
}
/// A `switch`-like method, using callbacks.
///
/// As opposed to `map`, this offers destructuring.
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case Subclass2(:final field2):
///     return ...;
/// }
/// ```

@optionalTypeArgs TResult when<TResult extends Object?>(TResult Function( DateTime savedAt,  List<Analysis> items)  $default,) {final _that = this;
switch (_that) {
case _CachedHistory():
return $default(_that.savedAt,_that.items);case _:
  throw StateError('Unexpected subclass');

}
}
/// A variant of `when` that fallback to returning `null`
///
/// It is equivalent to doing:
/// ```dart
/// switch (sealedClass) {
///   case Subclass(:final field):
///     return ...;
///   case _:
///     return null;
/// }
/// ```

@optionalTypeArgs TResult? whenOrNull<TResult extends Object?>(TResult? Function( DateTime savedAt,  List<Analysis> items)?  $default,) {final _that = this;
switch (_that) {
case _CachedHistory() when $default != null:
return $default(_that.savedAt,_that.items);case _:
  return null;

}
}

}

/// @nodoc
@JsonSerializable()

class _CachedHistory implements CachedHistory {
  const _CachedHistory({required this.savedAt, required  List<Analysis> items}): _items = items;
  factory _CachedHistory.fromJson(Map<String, dynamic> json) => _$CachedHistoryFromJson(json);

@override final  DateTime savedAt;
 final  List<Analysis> _items;
@override List<Analysis> get items {
  if (_items is EqualUnmodifiableListView) return _items;
  // ignore: implicit_dynamic_type
  return EqualUnmodifiableListView(_items);
}


/// Create a copy of CachedHistory
/// with the given fields replaced by the non-null parameter values.
@override @JsonKey(includeFromJson: false, includeToJson: false)
@pragma('vm:prefer-inline')
_$CachedHistoryCopyWith<_CachedHistory> get copyWith => __$CachedHistoryCopyWithImpl<_CachedHistory>(this, _$identity);

@override
Map<String, dynamic> toJson() {
  return _$CachedHistoryToJson(this, );
}

@override
bool operator ==(Object other) {
    return identical(this, other) || (other.runtimeType == runtimeType&&other is _CachedHistory&&(identical(other.savedAt, savedAt) || other.savedAt == savedAt)&&const DeepCollectionEquality().equals(other.items, _items));
}

@JsonKey(includeFromJson: false, includeToJson: false)
@override
int get hashCode {
    return Object.hash(runtimeType,savedAt,const DeepCollectionEquality().hash(_items));
}

@override
String toString() {
    return 'CachedHistory(savedAt: $savedAt, items: $items)';
}


}

/// @nodoc
abstract mixin class _$CachedHistoryCopyWith<$Res> implements $CachedHistoryCopyWith<$Res> {
  factory _$CachedHistoryCopyWith(_CachedHistory value, $Res Function(_CachedHistory) _then) = __$CachedHistoryCopyWithImpl;
@override @useResult
$Res call({
 DateTime savedAt, List<Analysis> items
});




}
/// @nodoc
class __$CachedHistoryCopyWithImpl<$Res>
    implements _$CachedHistoryCopyWith<$Res> {
  __$CachedHistoryCopyWithImpl(this._self, this._then);

  final _CachedHistory _self;
  final $Res Function(_CachedHistory) _then;

/// Create a copy of CachedHistory
/// with the given fields replaced by the non-null parameter values.
@override @pragma('vm:prefer-inline') $Res call({Object? savedAt = null,Object? items = null,}) {
  return _then(_CachedHistory(
savedAt: null == savedAt ? _self.savedAt : savedAt // ignore: cast_nullable_to_non_nullable
as DateTime,items: null == items ? _self._items : items // ignore: cast_nullable_to_non_nullable
as List<Analysis>,
  ));
}


}

// dart format on
