import { addKnownSecretValues } from './addKnownSecretValues'
import { alignRedactedText } from './alignRedactedText'
import { applyRedactionPattern } from './applyRedactionPattern'
import { applyRedactionRules } from './applyRedactionRules'
import { characterClassChangeRate } from './characterClassChangeRate'
import { ASSIGNED_SECRET_KEYS } from './constants/ASSIGNED_SECRET_KEYS'
import { ASSIGNED_SECRET_PATTERNS } from './constants/ASSIGNED_SECRET_PATTERNS'
import { ASSIGNED_VALUE_REST_PATTERN } from './constants/ASSIGNED_VALUE_REST_PATTERN'
import { ATRIUM_KEY_MIN_LENGTH } from './constants/ATRIUM_KEY_MIN_LENGTH'
import { ATRIUM_KEY_PATTERN } from './constants/ATRIUM_KEY_PATTERN'
import { AUTHORIZATION_WORD_SOURCE } from './constants/AUTHORIZATION_WORD_SOURCE'
import { BASIC_AUTHORIZATION_PATTERN } from './constants/BASIC_AUTHORIZATION_PATTERN'
import { CREDENTIAL_FLAG_PATTERN } from './constants/CREDENTIAL_FLAG_PATTERN'
import { CREDENTIAL_LABEL_MAX_WORDS } from './constants/CREDENTIAL_LABEL_MAX_WORDS'
import { CREDENTIAL_LABEL_PREFIXES } from './constants/CREDENTIAL_LABEL_PREFIXES'
import { CREDENTIAL_LABEL_SUFFIXES } from './constants/CREDENTIAL_LABEL_SUFFIXES'
import { CREDENTIAL_WORD_PATTERN } from './constants/CREDENTIAL_WORD_PATTERN'
import { CURL_COMMAND_PATTERN } from './constants/CURL_COMMAND_PATTERN'
import { CURL_PASSWORD_PATTERN } from './constants/CURL_PASSWORD_PATTERN'
import { CURL_USER_PATTERN } from './constants/CURL_USER_PATTERN'
import { DATABASE_CLIENT_COMMAND_PATTERN } from './constants/DATABASE_CLIENT_COMMAND_PATTERN'
import { DATABASE_CLIENT_PASSWORD_PATTERN } from './constants/DATABASE_CLIENT_PASSWORD_PATTERN'
import { ENVIRONMENT_ASSIGNMENT_PATTERN } from './constants/ENVIRONMENT_ASSIGNMENT_PATTERN'
import { ESCAPED_PRIVATE_KEY_PATTERN } from './constants/ESCAPED_PRIVATE_KEY_PATTERN'
import { GENERIC_TOKEN_PATTERNS } from './constants/GENERIC_TOKEN_PATTERNS'
import { GLUED_LEFT_EDGE_PATTERN } from './constants/GLUED_LEFT_EDGE_PATTERN'
import { IDENTIFIER_KEY_LABEL_END_PATTERN } from './constants/IDENTIFIER_KEY_LABEL_END_PATTERN'
import { INLINE_SECRET_PATTERN } from './constants/INLINE_SECRET_PATTERN'
import { JOINED_NAME_MAX_LENGTH } from './constants/JOINED_NAME_MAX_LENGTH'
import { JOINED_NAME_PATTERN } from './constants/JOINED_NAME_PATTERN'
import { JUDGED_VALUE_MAX_LENGTH } from './constants/JUDGED_VALUE_MAX_LENGTH'
import { KEY_MATERIAL_RUN_MIN_LENGTH } from './constants/KEY_MATERIAL_RUN_MIN_LENGTH'
import { KNOWN_SECRET_MIN_LENGTH } from './constants/KNOWN_SECRET_MIN_LENGTH'
import { LABEL_TO_VALUE_SOURCE } from './constants/LABEL_TO_VALUE_SOURCE'
import { LITERAL_ESCAPE_MARK } from './constants/LITERAL_ESCAPE_MARK'
import { LITERAL_ESCAPE_PATTERN } from './constants/LITERAL_ESCAPE_PATTERN'
import { MODEL_FAMILIES } from './constants/MODEL_FAMILIES'
import { NAME_VALUE_LABEL_PATTERN } from './constants/NAME_VALUE_LABEL_PATTERN'
import { NAMED_ASSIGNMENT_PATTERN } from './constants/NAMED_ASSIGNMENT_PATTERN'
import { NAMED_VALUE_PATTERN } from './constants/NAMED_VALUE_PATTERN'
import { NON_SECRET_VARIABLE_WORDS } from './constants/NON_SECRET_VARIABLE_WORDS'
import { PEM_BODY_PREFIX_MAX_LENGTH } from './constants/PEM_BODY_PREFIX_MAX_LENGTH'
import { PRIVATE_KEY_BEGIN_PATTERN } from './constants/PRIVATE_KEY_BEGIN_PATTERN'
import { PRIVATE_KEY_END_PATTERN } from './constants/PRIVATE_KEY_END_PATTERN'
import { PRIVATE_KEY_MARKER } from './constants/PRIVATE_KEY_MARKER'
import { PUBLIC_KEY_QUALIFIERS } from './constants/PUBLIC_KEY_QUALIFIERS'
import { QUOTE_TOKEN_PATTERN } from './constants/QUOTE_TOKEN_PATTERN'
import { QUOTED_REFERENCE_PATTERN } from './constants/QUOTED_REFERENCE_PATTERN'
import { REDACTION_PASS_LIMIT } from './constants/REDACTION_PASS_LIMIT'
import { REFERENCE_VALUE_PATTERN } from './constants/REFERENCE_VALUE_PATTERN'
import { REMOVED_SPAN_LABEL_LENGTH } from './constants/REMOVED_SPAN_LABEL_LENGTH'
import { SECRET_VARIABLE_WORD_PATTERN } from './constants/SECRET_VARIABLE_WORD_PATTERN'
import { SPANISH_CREDENTIAL_NOUN_PATTERN } from './constants/SPANISH_CREDENTIAL_NOUN_PATTERN'
import { SPANISH_TOKEN_LINKS } from './constants/SPANISH_TOKEN_LINKS'
import { SQL_PASSWORD_PATTERN } from './constants/SQL_PASSWORD_PATTERN'
import { SSHPASS_PASSWORD_PATTERN } from './constants/SSHPASS_PASSWORD_PATTERN'
import { TABLE_ROW_PREFIX_PATTERN } from './constants/TABLE_ROW_PREFIX_PATTERN'
import { TOKEN_LEFT_EDGE } from './constants/TOKEN_LEFT_EDGE'
import { TOKEN_RIGHT_EDGE } from './constants/TOKEN_RIGHT_EDGE'
import { UNQUOTED_VALUE_CHARACTER } from './constants/UNQUOTED_VALUE_CHARACTER'
import { UNQUOTED_VALUE_PATTERN } from './constants/UNQUOTED_VALUE_PATTERN'
import { URL_USER_PATTERN } from './constants/URL_USER_PATTERN'
import { VALUE_JOINER_PATTERN } from './constants/VALUE_JOINER_PATTERN'
import { VALUE_LINE_END_PATTERN } from './constants/VALUE_LINE_END_PATTERN'
import { VENDOR_TOKEN_PATTERNS } from './constants/VENDOR_TOKEN_PATTERNS'
import { XML_ELEMENT_PATTERN } from './constants/XML_ELEMENT_PATTERN'
import { countBelow } from './countBelow'
import { countOccurrences } from './countOccurrences'
import { createKnownSecretRedactor } from './createKnownSecretRedactor'
import { credentialFlagValueEnd } from './credentialFlagValueEnd'
import { hashText } from './hashText'
import { hasTokenShape } from './hasTokenShape'
import { hideRangesInLiteral } from './hideRangesInLiteral'
import { holdsEscapedPrivateKey } from './holdsEscapedPrivateKey'
import { isAlphanumericCharacter } from './isAlphanumericCharacter'
import { isBase64Character } from './isBase64Character'
import { isBoundedOccurrence } from './isBoundedOccurrence'
import { isCodeExpressionValue } from './isCodeExpressionValue'
import { isCodeReferenceValue } from './isCodeReferenceValue'
import { isCredentialValue } from './isCredentialValue'
import { isDatabaseClientPassword } from './isDatabaseClientPassword'
import { isDigitlessPasswordValue } from './isDigitlessPasswordValue'
import { isFilePathValue } from './isFilePathValue'
import { isIdentifierUnderKey } from './isIdentifierUnderKey'
import { isInlineSecretLabel } from './isInlineSecretLabel'
import { isKnownSecretCandidate } from './isKnownSecretCandidate'
import { isModelNameValue } from './isModelNameValue'
import { isNamedSecretLabel } from './isNamedSecretLabel'
import { isNamedValueSecret } from './isNamedValueSecret'
import { isNameValueShape } from './isNameValueShape'
import { isNonSecretValue } from './isNonSecretValue'
import { isOpaqueTokenValue } from './isOpaqueTokenValue'
import { isOrdinaryValueShape } from './isOrdinaryValueShape'
import { isPasswordFlagMention } from './isPasswordFlagMention'
import { isPasswordFlagName } from './isPasswordFlagName'
import { isPasswordLabel } from './isPasswordLabel'
import { isPasswordLiteral } from './isPasswordLiteral'
import { isPasswordVariableName } from './isPasswordVariableName'
import { isPathShapedValue } from './isPathShapedValue'
import { isPemBodyLine } from './isPemBodyLine'
import { isPemHeaderLine } from './isPemHeaderLine'
import { isPrivateKeyMarkerLine } from './isPrivateKeyMarkerLine'
import { isPrivateKeyMaterial } from './isPrivateKeyMaterial'
import { isProductNameValue } from './isProductNameValue'
import { isRecurringSecretValue } from './isRecurringSecretValue'
import { isReferenceValueAt } from './isReferenceValueAt'
import { isSchemeRelativeUrl } from './isSchemeRelativeUrl'
import { isSecretTableCell } from './isSecretTableCell'
import { isSecretTableLabel } from './isSecretTableLabel'
import { isSecretVariableName } from './isSecretVariableName'
import { isTableSeparatorRow } from './isTableSeparatorRow'
import { isTaxReferenceLabel } from './isTaxReferenceLabel'
import { isTaxReferenceValue } from './isTaxReferenceValue'
import { isTechnicalTermValue } from './isTechnicalTermValue'
import { isUpperCaseText } from './isUpperCaseText'
import { isUuidValue } from './isUuidValue'
import { isVariableNameValue } from './isVariableNameValue'
import { leadingKeyMaterialLength } from './leadingKeyMaterialLength'
import { listChosenSecrets } from './listChosenSecrets'
import { listKeyMaterialLines } from './listKeyMaterialLines'
import { listRecordRedactedSecrets } from './listRecordRedactedSecrets'
import { listRedactedSecrets } from './listRedactedSecrets'
import { listRemovedSpans } from './listRemovedSpans'
import { listRemovedSpanSecrets } from './listRemovedSpanSecrets'
import { listValueReadings } from './listValueReadings'
import { looksLikePemBodyLine } from './looksLikePemBodyLine'
import { matchEndAt } from './matchEndAt'
import { namedSecretEnd } from './namedSecretEnd'
import { openingQuote } from './openingQuote'
import { opensPrivateKeyBlock } from './opensPrivateKeyBlock'
import { quotedValueEnd } from './quotedValueEnd'
import { quotePositions } from './quotePositions'
import { redactAssignedSecrets } from './redactAssignedSecrets'
import { redactAtriumKeys } from './redactAtriumKeys'
import { redactBasicAuthorization } from './redactBasicAuthorization'
import { redactConversationRecord } from './redactConversationRecord'
import { redactConversationText } from './redactConversationText'
import { redactCredentialFlags } from './redactCredentialFlags'
import { redactCurlCommandPasswords } from './redactCurlCommandPasswords'
import { redactCurlUserPasswords } from './redactCurlUserPasswords'
import { redactDatabaseClientPasswords } from './redactDatabaseClientPasswords'
import { redactDatabaseCommandPasswords } from './redactDatabaseCommandPasswords'
import { redactedValueEnd } from './redactedValueEnd'
import { redactEnvironmentSecretAssignments } from './redactEnvironmentSecretAssignments'
import { redactEscapedPrivateKeyLine } from './redactEscapedPrivateKeyLine'
import { redactInlinePrivateKeys } from './redactInlinePrivateKeys'
import { redactKeyMaterialRuns } from './redactKeyMaterialRuns'
import { redactLabelledInlineSecrets } from './redactLabelledInlineSecrets'
import { redactMarkdownTableSecrets } from './redactMarkdownTableSecrets'
import { redactMatchedValues } from './redactMatchedValues'
import { redactNamedSecrets } from './redactNamedSecrets'
import { redactNamedSecretsInLine } from './redactNamedSecretsInLine'
import { redactPrivateKeyBlocks } from './redactPrivateKeyBlocks'
import { redactSensitiveText } from './redactSensitiveText'
import { redactSensitiveTextOnce } from './redactSensitiveTextOnce'
import { redactSqlPasswords } from './redactSqlPasswords'
import { redactXmlElementSecrets } from './redactXmlElementSecrets'
import { searchFrom } from './searchFrom'
import { secretTableColumns } from './secretTableColumns'
import { spanishLabelStart } from './spanishLabelStart'
import { splitNameWords } from './splitNameWords'
import { sqlPasswordEnd } from './sqlPasswordEnd'
import { sqlStringEnd } from './sqlStringEnd'
import { textBefore } from './textBefore'
import { trimConversationQuotes } from './trimConversationQuotes'
import { trimTrailing } from './trimTrailing'
import { unenclosedValueEnd } from './unenclosedValueEnd'
import { unquotedRedactedValueEnd } from './unquotedRedactedValueEnd'
import { unswallowedValueEnd } from './unswallowedValueEnd'
import { valueBeforeOuterBracket } from './valueBeforeOuterBracket'

/**
 * A fingerprint of the redactor a redaction plan is applied with.
 *
 * A redaction plan records it, and apply refuses a plan whose redactor has
 * changed since: the reviewed plan described what that redactor would replace.
 * shortcut: hashes the functions' source text, so a reformat also refuses a
 * plan (re-plan), and a new redactor module or pattern constant must be
 * added to this list.
 */
export const conversationRedactorSha256 = () =>
  hashText(
    [
      applyRedactionPattern,
      redactAssignedSecrets,
      redactLabelledInlineSecrets,
      redactEnvironmentSecretAssignments,
      hasTokenShape,
      isFilePathValue,
      isInlineSecretLabel,
      isSecretTableLabel,
      isSecretVariableName,
      isTaxReferenceLabel,
      redactPrivateKeyBlocks,
      redactInlinePrivateKeys,
      redactKeyMaterialRuns,
      leadingKeyMaterialLength,
      holdsEscapedPrivateKey,
      isPrivateKeyMarkerLine,
      redactEscapedPrivateKeyLine,
      ESCAPED_PRIVATE_KEY_PATTERN,
      isCodeExpressionValue,
      isSchemeRelativeUrl,
      redactSensitiveText,
      redactConversationRecord,
      listChosenSecrets,
      alignRedactedText,
      hideRangesInLiteral,
      isBase64Character,
      PEM_BODY_PREFIX_MAX_LENGTH,
      isPemBodyLine,
      isPemHeaderLine,
      isPrivateKeyMaterial,
      ASSIGNED_SECRET_KEYS,
      isTaxReferenceValue,
      isVariableNameValue,
      isCodeReferenceValue,
      isNonSecretValue,
      createKnownSecretRedactor,
      isKnownSecretCandidate,
      redactConversationText,
      isBoundedOccurrence,
      GLUED_LEFT_EDGE_PATTERN,
      isAlphanumericCharacter,
      opensPrivateKeyBlock,
      looksLikePemBodyLine,
      PRIVATE_KEY_BEGIN_PATTERN,
      PRIVATE_KEY_END_PATTERN,
      KEY_MATERIAL_RUN_MIN_LENGTH,
      PRIVATE_KEY_MARKER,
      addKnownSecretValues,
      listRecordRedactedSecrets,
      listRedactedSecrets,
      listRemovedSpans,
      listRemovedSpanSecrets,
      listKeyMaterialLines,
      isRecurringSecretValue,
      isOpaqueTokenValue,
      isIdentifierUnderKey,
      isTechnicalTermValue,
      isModelNameValue,
      MODEL_FAMILIES,
      isDigitlessPasswordValue,
      isOrdinaryValueShape,
      isNameValueShape,
      NAME_VALUE_LABEL_PATTERN,
      isPathShapedValue,
      isUuidValue,
      isProductNameValue,
      characterClassChangeRate,
      trimConversationQuotes,
      LABEL_TO_VALUE_SOURCE,
      IDENTIFIER_KEY_LABEL_END_PATTERN,
      URL_USER_PATTERN,
      REMOVED_SPAN_LABEL_LENGTH,
      KNOWN_SECRET_MIN_LENGTH,
      VENDOR_TOKEN_PATTERNS,
      INLINE_SECRET_PATTERN,
      ENVIRONMENT_ASSIGNMENT_PATTERN,
      NON_SECRET_VARIABLE_WORDS,
      SECRET_VARIABLE_WORD_PATTERN,
      CREDENTIAL_LABEL_SUFFIXES,
      CREDENTIAL_LABEL_PREFIXES,
      CREDENTIAL_LABEL_MAX_WORDS,
      PUBLIC_KEY_QUALIFIERS,
      SPANISH_TOKEN_LINKS,
      applyRedactionRules,
      JSON.stringify(
        ASSIGNED_SECRET_PATTERNS.map(({ pattern }) => String(pattern)),
      ),
      ASSIGNED_VALUE_REST_PATTERN,
      ATRIUM_KEY_MIN_LENGTH,
      ATRIUM_KEY_PATTERN,
      AUTHORIZATION_WORD_SOURCE,
      BASIC_AUTHORIZATION_PATTERN,
      CREDENTIAL_FLAG_PATTERN,
      CREDENTIAL_WORD_PATTERN,
      CURL_COMMAND_PATTERN,
      DATABASE_CLIENT_COMMAND_PATTERN,
      DATABASE_CLIENT_PASSWORD_PATTERN,
      SQL_PASSWORD_PATTERN,
      XML_ELEMENT_PATTERN,
      TABLE_ROW_PREFIX_PATTERN,
      SSHPASS_PASSWORD_PATTERN,
      CURL_PASSWORD_PATTERN,
      CURL_USER_PATTERN,
      GENERIC_TOKEN_PATTERNS,
      JOINED_NAME_MAX_LENGTH,
      JOINED_NAME_PATTERN,
      JUDGED_VALUE_MAX_LENGTH,
      LITERAL_ESCAPE_MARK,
      LITERAL_ESCAPE_PATTERN,
      NAMED_ASSIGNMENT_PATTERN,
      NAMED_VALUE_PATTERN,
      QUOTED_REFERENCE_PATTERN,
      QUOTE_TOKEN_PATTERN,
      REFERENCE_VALUE_PATTERN,
      SPANISH_CREDENTIAL_NOUN_PATTERN,
      TOKEN_LEFT_EDGE,
      TOKEN_RIGHT_EDGE,
      UNQUOTED_VALUE_CHARACTER,
      UNQUOTED_VALUE_PATTERN,
      VALUE_LINE_END_PATTERN,
      countBelow,
      countOccurrences,
      credentialFlagValueEnd,
      isCredentialValue,
      isNamedSecretLabel,
      isNamedValueSecret,
      isPasswordFlagMention,
      isPasswordFlagName,
      isPasswordLabel,
      isPasswordLiteral,
      isPasswordVariableName,
      isReferenceValueAt,
      isUpperCaseText,
      listValueReadings,
      matchEndAt,
      namedSecretEnd,
      openingQuote,
      quotePositions,
      quotedValueEnd,
      redactAtriumKeys,
      redactBasicAuthorization,
      redactCredentialFlags,
      redactSqlPasswords,
      sqlPasswordEnd,
      sqlStringEnd,
      redactXmlElementSecrets,
      redactCurlCommandPasswords,
      redactCurlUserPasswords,
      redactDatabaseClientPasswords,
      redactDatabaseCommandPasswords,
      isDatabaseClientPassword,
      redactMarkdownTableSecrets,
      isSecretTableCell,
      isTableSeparatorRow,
      secretTableColumns,
      redactMatchedValues,
      redactNamedSecrets,
      redactNamedSecretsInLine,
      redactedValueEnd,
      redactSensitiveTextOnce,
      REDACTION_PASS_LIMIT,
      searchFrom,
      spanishLabelStart,
      splitNameWords,
      textBefore,
      VALUE_JOINER_PATTERN,
      trimTrailing,
      unenclosedValueEnd,
      unquotedRedactedValueEnd,
      unswallowedValueEnd,
      valueBeforeOuterBracket,
    ]
      .map((redactor) => String(redactor))
      .join('\0'),
  )
